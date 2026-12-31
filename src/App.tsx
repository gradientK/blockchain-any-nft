import type { ReactNode } from "react"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import { useAccount, useSwitchChain } from "wagmi"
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
import NftMain from './pages/nft.tsx'

// Blocks the pages while the wallet is on an unsupported network
function SupportedNetworkOnly({ children }: { children: ReactNode }) {
  const { isConnected, chainId } = useAccount()
  const { switchChain, isPending, error } = useSwitchChain()

  const isSupported = networks.some((network) => network.chain.id === chainId)
  if (!isConnected || isSupported) return children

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
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="body-container">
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
