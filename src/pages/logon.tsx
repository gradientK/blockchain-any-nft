import React from "react"
import { Link } from 'react-router-dom';
import { useConnection, useDisconnect, useEnsName } from 'wagmi'
import { WalletOptions } from "../components/wallet/wallet-options.tsx"

export default function LogonMain() {
  const { address, isConnected } = useConnection()
  const { data: ensName } = useEnsName({ address })
  const { mutate: disconnect, isPending, error } = useDisconnect()

  if (isConnected) {
    return (
      <div className="wallet-connect-container">
        <h3>{address ? "Wallet Connected" : "No Account Shared"}</h3>

        {/* Wallets do not tell websites when they are locked, so only claim site access here */}
        {address ? (
          <>
            <div className="connection-status">
              <span className="status-icon"></span>
              <span className="status-text">Connected to This Site</span>
            </div>
            <div className="wallet-address">
              {ensName ? `${ensName} (${address})` : address}
            </div>
            <p>This site stays connected while your wallet is locked. Your wallet must be unlocked to approve a transaction.</p>
          </>
        ) : (
          <p>Your wallet is not sharing an account. Check your wallet, or disconnect and connect again.</p>
        )}

        <button 
          onClick={() => disconnect()} 
          className="action-button disconnect-button"
          disabled={isPending}
        >
          {isPending ? "Disconnecting..." : "Disconnect Wallet"}
        </button>
        {error && <p>Could not disconnect. Remove this site in your wallet, then refresh the page.</p>}

        <Link to="/">Return Home</Link>
      </div>
    )
  }
  return <Reconnect />
}

function Reconnect() {
  return (
    <div className="wallet-connect-container">
      <h3>Connect Your Wallet</h3>
      <p>Choose a wallet to connect to the marketplace</p>
      <WalletOptions />
    </div>
  )
}
