import { useEffect, useRef, type ReactNode } from "react"
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from "react-router-dom"
import { useConnection, useChainId, useSwitchChain } from "wagmi"
import { activeChain } from "./config/wagmi.ts"
import { networks } from "./config/networks.ts"
import './styles/main.scss';
import NavigationBar from './components/navbar/navigation-bar.tsx'
import Footer from './components/footer/footer.tsx'
import PageNotFound from './components/ui/not-found.tsx'
import AdminMain from './pages/admin.tsx'
import HomeMain from './pages/home.tsx'
import BurnMain from './pages/burn.tsx'
import InstructionsMain from './pages/instructions.tsx'
import LogonMain from './pages/logon.tsx'
import MarketplaceMain from './pages/marketplace.tsx'
import MintMain from './pages/mint.tsx'
import NetworkMain from './pages/network.tsx'
import NftMain from './pages/nft.tsx'

// Blocks the pages while the wallet is on an unsupported network
function SupportedNetworkOnly({ children }: { children: ReactNode }) {
  const { isConnected, chainId } = useConnection()
  const { mutate: switchChain, isPending, error } = useSwitchChain()
  const { pathname } = useLocation()

  const isSupported = networks.some((network) => network.chain.id === chainId)
  // The Network page stays reachable so the network can be changed there,
  // and the logon page so the wallet address and disconnect button always show
  const isAlwaysOpen = pathname.startsWith("/network") || pathname.startsWith("/logon")
  if (!isConnected || isSupported || isAlwaysOpen) return children

  return (
    <div className="wallet-connect-container">
      <h3>Wrong Network</h3>
      <p>Your wallet is on a different network.</p>
      <button
        className="action-button"
        disabled={isPending}
        onClick={() => switchChain({ chainId: activeChain.id })}
      >
        Switch Network
      </button>
      {error && <p>Could not switch. Change the network in your wallet.</p>}
      <p><Link to="/network/">Choose a network</Link></p>
    </div>
  )
}

// Token IDs differ between networks, so leave single NFT pages after a switch
function LeaveNftOnSwitch() {
  const chainId = useChainId()
  const { status } = useConnection()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const previous = useRef({ chainId, status })

  useEffect(() => {
    const last = previous.current
    previous.current = { chainId, status }
    // A status change at the same time means the wallet is just reconnecting
    if (last.chainId === chainId || last.status !== status) return
    if (pathname.startsWith("/nft") || pathname.startsWith("/burn")) {
      navigate("/marketplace/")
    }
  }, [chainId, status, pathname, navigate])

  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="body-container">
        <LeaveNftOnSwitch />
        <NavigationBar />
        <main className="main-container"> 
          <SupportedNetworkOnly>
            <Routes>
              <Route path="/admin/" element={<AdminMain />} />
              <Route path="/" element={<HomeMain />} />
              <Route path="/burn/" element={<BurnMain />} />
              <Route path="/instructions/" element={<InstructionsMain />} />
              <Route path="/logon/" element={<LogonMain />} />
              <Route path="/marketplace/" element={<MarketplaceMain />} />
              <Route path="/mint/" element={<MintMain />} />
              <Route path="/network/" element={<NetworkMain />} />
              <Route path="/nft/" element={<NftMain />} />
              <Route path="*" element={<PageNotFound />} />
            </Routes>
          </SupportedNetworkOnly>
        </main>
      </div>
      <Footer />
    </BrowserRouter>
  )
}
