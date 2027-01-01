import { Link } from 'react-router-dom';
import { useConnection } from "wagmi"

export default function LogonLink() {
  // After a page load it takes a moment to find a wallet that is already connected
  const { isConnecting, isReconnecting } = useConnection()

  return (
    <div className="logon-prompt">
      <h3>Any NFT Marketplace</h3>
      {(isConnecting || isReconnecting) && <p>Checking for a connected wallet...</p>}
      <Link to="/logon/">Connect Your Wallet</Link>
    </div>
  )
}
