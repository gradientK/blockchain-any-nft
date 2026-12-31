import { useState } from "react"
import { Link } from 'react-router-dom';
import { ethers } from "ethers"
import { useConnection } from "wagmi"
import { abi } from "../config/abi.ts"
import { useActiveNetwork } from "../config/prop-reader.tsx"
import LogonLink from "../components/ui/logon-link.tsx"
import TransactionStatus, { useTransaction } from "../components/ui/transaction-status.tsx"
import { IsValidEth } from "../utilities/misc-util.tsx"

export default function MintMain() {
  const { isConnected } = useConnection()
  if (isConnected) return <Mint />
  return <LogonLink />
}

function Mint() {
  const { contractAddress, chain } = useActiveNetwork()
  const coin = chain.nativeCurrency.symbol
  const [inputs, setInputs] = useState({
    name: "",
    description: "",      
    uri: "",
    price: ""
  })
  const [formError, setFormError] = useState("")

  // Clear the form only after the mint is confirmed
  const { send, isBusy, status } = useTransaction(() => setInputs({
    name: "",
    description: "",
    uri: "",
    price: ""
  }))

  // Show a form problem on screen and in the console
  function showError(message: string) {
    console.info(message)
    setFormError(message)
  }

  const handleChange = (event: { target: { name: any; value: any } }) => {
    const name = event.target.name;
    const value = event.target.value;
    setInputs(values => ({...values, [name]: value}))
  }

  function MintToChain() {
    setFormError("")
    let validInputs: boolean = true 
    let priceInWei: bigint = BigInt(0)

    if (inputs.name !== "" || inputs.description !== "" || inputs.uri !== "" || inputs.price !== "") {         
      if (inputs.name.length > 100 || inputs.name.length === 0) {
        showError("NFT Name is required, up to 100 characters")
        validInputs = false
      } else if (inputs.description.length > 500 || inputs.description.length === 0) {
        showError("Description is required, up to 500 characters")
        validInputs = false
      } else if (inputs.uri.length > 500 || inputs.uri.length === 0) {
        showError("Image link is required, up to 500 characters")
        validInputs = false
      } else if (!IsValidEth(inputs.price) && !(inputs.price.trim() !== "" && Number(inputs.price) === 0)) { 
        showError("Price entered is not a valid price")
        validInputs = false
      } else {
        priceInWei = BigInt(ethers.parseEther(inputs.price))
        if (priceInWei < 1000 && priceInWei !== BigInt(0)) {
          showError("Price must be at least 0.000000000000001 " + coin)
          validInputs = false
        }
      }

      let rawUri = inputs.uri.replace('dl=0', 'raw=1') // needed for DropBox

      if (validInputs) {
        send({
          abi,
          address: contractAddress,
          functionName: 'mintNFT',
          args: [
            inputs.name,
            inputs.description,
            rawUri,
            priceInWei
          ]
        })
        console.info("Minting " + inputs.name)
      }
    } else {
      showError("Fields may not be empty")
    }
  }

  return (
    <div className="mint-container">
      <h2>Mint Your NFT</h2>
      
      <div className="mint-intro">
        <p>
          New to minting? Check out our{' '}
          <Link to="/instructions">step-by-step instructions</Link>{' '}
          before you begin.
        </p>
      </div>

      <div className="mint-form">
        <div className="form-group">
          <label>NFT Name</label>
          <input
            type="text"
            name="name"
            value={inputs.name}
            onChange={handleChange}
            placeholder="Cat in Space"
            maxLength={100}
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={inputs.description}
            onChange={handleChange}
            placeholder="A trippy cat flying through the cosmos..."
            maxLength={500}
          />
        </div>

        <div className="form-group">
          <label>Dropbox Image Link</label>
          <input
            type="text"
            name="uri"
            value={inputs.uri}
            onChange={handleChange}
            placeholder="https://www.dropbox.com/scl/fi/..."
            maxLength={500}
          />
        </div>

        <div className="form-group">
          <label>Price in {coin} (enter '0' if not for sale)</label>
          <input
            type="text"
            name="price"
            value={inputs.price}
            onChange={handleChange}
            placeholder="155.3"
            maxLength={64}
          />
        </div>

        <button onClick={MintToChain} disabled={isBusy}>Mint NFT</button>
        {formError && <TransactionStatus type="failed" message={formError} />}
        <TransactionStatus type={status.type} message={status.message} />
      </div>
    </div>
  )
}