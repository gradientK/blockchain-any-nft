import { Link } from 'react-router-dom';
import { ConnectionStatus } from "./connection-status.tsx"
import { NetworkSelector } from "./network-selector.tsx"
import { useActiveNetwork } from "../../config/prop-reader.tsx"
import logoBanner from "../../images/LogoBanner.jpg"

export default function NavigationBar() {
  const { chain, icon } = useActiveNetwork()

  return (    
    <div>
      <div className='nav-bar'>
        <div className='nav-home'>
          <Link to="/">Home</Link>
        </div>
        <div className='nav-links'>
          <Link to="/mint/">Mint</Link>
          <Link to="/instructions/">Mint Instructions</Link>
          <Link to="/marketplace/">Marketplace</Link>
        </div>
        <div className='nav-status'>
          <NetworkSelector />
          <ConnectionStatus />
        </div>
      </div>
      <div className='logo-banner'>
        <div className="logo-container">
          <img src={logoBanner} alt="Any NFT Marketplace" className="logo-main" />
          <div className="network-branding">
            <span className="network-text">Powered by</span>
            <img src={icon} alt={chain.name} className="network-icon" />
            <span className="network-name">{chain.name}</span>
          </div>
        </div>
      </div>
    </div>
  )
}