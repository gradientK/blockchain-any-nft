import { useState } from "react"
import { useConnection } from "wagmi"
import { abi } from "../config/abi.ts"
import { useActiveNetwork } from "../config/prop-reader.tsx"
import LogonLink from "../components/ui/logon-link.tsx"
import TransactionStatus, { useTransaction } from "../components/ui/transaction-status.tsx"
import { 
  GetContractOwner, GetRoyalty, GetTotalMinted, GetTotalMintable, IsPaused 
} from "../utilities/contract-interface.tsx"

export default function AdminMain() {
  const { isConnected } = useConnection()
  if (isConnected) return <Admin />
  return <LogonLink />
}

function Admin() {
  const { address } = useConnection()
  const { contractAddress } = useActiveNetwork()

  const owner: string = GetContractOwner()
  let paused: boolean | undefined = undefined
  
  try {
    paused = IsPaused()
  } catch (error) {
    console.error("Failed to get smart contract Paused status.")
  }

  const royalty: String = String(GetRoyalty())
  const minted: String = String(GetTotalMinted())
  const mintable: String = String(GetTotalMintable(address))

  const [newRoyaltyPercentage, setNewRoyaltyPercentage] = useState('');
  const [totalMintableIncreaseAmount, setTotalMintableIncreaseAmount] = useState('');
  const [newContractOwner, setNewContractOwner] = useState('');
  const [formError, setFormError] = useState('')

  // Clear the forms once a change is confirmed
  const { send, isBusy, status } = useTransaction(() => {
    setNewRoyaltyPercentage('')
    setTotalMintableIncreaseAmount('')
    setNewContractOwner('')
  })

  // Show a form problem on screen and in the console
  function showError(message: string) {
    console.warn(message)
    setFormError(message)
  }

  const statusMessages = (
    <>
      {formError && <TransactionStatus type="failed" message={formError} />}
      <TransactionStatus type={status.type} message={status.message} />
    </>
  )

  if (owner.toUpperCase() === address?.toUpperCase()) {
    if (paused === undefined) {
      return (
        <div className="admin-container">
          <h2>Smart Contract Administration</h2>
          {AdminDetails()}
          <div className="pause-status">
            Pause status unknown, unable to modify at this time.
          </div>
        </div>
      )
    } else if (paused) {
      return (
        <div className="admin-container">
          <h2>Smart Contract Administration</h2>
          <div className="pause-status paused">⚠️ Contract is Paused</div>
          {AdminDetails()}
          <h3>Contract Controls</h3>
          <button onClick={UnpauseSmartContract} className="success" disabled={isBusy}>
            Unpause Contract
          </button>
        </div>
      )
    } else {
      return (
        <div className="admin-container">
          <h2>Smart Contract Administration</h2>
          <div className="pause-status active">✓ Contract is Active</div>
          {AdminDetails()}
          <h3>Contract Controls</h3>
          <button onClick={PauseSmartContract} className="danger" disabled={isBusy}>
            Pause Contract
          </button>
        </div>
      )
    }
  } else {
    return (
      <div className="admin-container">
        <h2>AnyNFT Smart Contract</h2>
        {statusMessages}
        <p>You do not have administrator access to this contract.</p>
      </div>
    )
  }
  
  function AdminDetails() {
    return (
      <div>
        {statusMessages}
        <div className="admin-section">
          <h3>Contract Information</h3>
          <div className="admin-info">Contract Owner: {owner}</div>
          <div className="admin-info">Total Minted: {minted} NFTs</div>
          <div className="admin-info">Total Mintable: {mintable} NFTs</div>
        </div>

        <div className="admin-section">
          <h3>Royalty Settings</h3>
          <div className="admin-info">Current Royalty: {royalty}%</div>
          <div className="utility-form">
            <div className="form-group">
              <label>Update Royalty Percentage</label>
              <input
                type="text"
                name="updateRoyalty"
                value={newRoyaltyPercentage}
                onChange={event => setNewRoyaltyPercentage(event.target.value)}
                placeholder="3"
                maxLength={64}
              />
            </div>
            <button onClick={UpdateRoyalty} disabled={isBusy}>Update Royalty</button>
          </div>
        </div>

        <div className="admin-section">
          <h3>Mintable Supply</h3>
          <div className="utility-form">
            <div className="form-group">
              <label>Increase Total Mintable</label>
              <input
                type="text"
                name="increaseTotalMintable"
                value={totalMintableIncreaseAmount}
                onChange={event => setTotalMintableIncreaseAmount(event.target.value)}
                placeholder="100"
                maxLength={16}
              />
            </div>
            <button onClick={IncreaseTotalMintable} disabled={isBusy}>Increase Supply</button>
          </div>
        </div>

        <div className="admin-section">
          <h3>Transfer Ownership</h3>
          <div className="utility-form">
            <div className="form-group">
              <label>New Owner's Address</label>
              <input
                type="text"
                name="transferContract"
                value={newContractOwner}
                onChange={event => setNewContractOwner(event.target.value)}
                placeholder="0x..."
                maxLength={256}
              />
            </div>
            <button onClick={TransferContractOwner} className="danger" disabled={isBusy}>
              Transfer Ownership
            </button>
          </div>
        </div>
      </div>
    )
  }

  function UpdateRoyalty() {
    setFormError('')
    if (!/^[1-9]\d*$/.test(newRoyaltyPercentage)) {
      showError("Royalty must be a whole number above 0")
    } else {
      send({
        abi,
        address: contractAddress,
        functionName: 'updateRoyalty',
        args: [BigInt(newRoyaltyPercentage)]
      })
    } 
  }

  function IncreaseTotalMintable() {
    setFormError('')
    if (!/^[1-9]\d*$/.test(totalMintableIncreaseAmount)) {
      showError("Increase amount must be a whole number above 0")
    } else {
      send({
        abi,
        address: contractAddress,
        functionName: 'increaseTotalMintable',
        args: [BigInt(totalMintableIncreaseAmount)]
      })
    } 
  }

  function TransferContractOwner() {
    setFormError('')
    if (newContractOwner.length !== 42 || !newContractOwner.startsWith("0x")) {
      showError("New contract owner address is not valid")
    } else {
      send({
        abi,
        address: contractAddress,
        functionName: 'transferContractOwner',
        args: [newContractOwner as `0x${string}`]
      })
    } 
  }

  function PauseSmartContract() {
    setFormError('')
    send({
      abi,
      address: contractAddress,
      functionName: 'pause'
    })
  }

  function UnpauseSmartContract() {
    setFormError('')
    send({
      abi,
      address: contractAddress,
      functionName: 'unpause'
    })
  }
}