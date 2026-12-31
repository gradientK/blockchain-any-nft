import { useEffect, useRef } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useAccount, useSwitchChain } from "wagmi"
import { useActiveNetwork } from "../../config/prop-reader.tsx"
import { networks } from "../../config/networks.ts"

export function NetworkSelector() {
  const { chain } = useActiveNetwork()
  const { status } = useAccount()
  const { switchChain, isPending } = useSwitchChain()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const previous = useRef({ chainId: chain.id, status })

  // Token IDs differ between networks, so leave single NFT pages after a switch
  useEffect(() => {
    const last = previous.current
    previous.current = { chainId: chain.id, status }
    // A status change at the same time means the wallet is just reconnecting
    if (last.chainId === chain.id || last.status !== status) return
    if (pathname.startsWith("/nft") || pathname.startsWith("/burn")) {
      navigate("/marketplace/")
    }
  }, [chain.id, status, pathname, navigate])

  // Nothing to choose with only one network
  if (networks.length < 2) return null

  return (
    <select
      className="network-selector"
      aria-label="Network"
      value={chain.id}
      disabled={isPending}
      onChange={(event) => switchChain({ chainId: Number(event.target.value) })}
    >
      {networks.map((network) => (
        <option key={network.chain.id} value={network.chain.id}>
          {network.chain.name}
        </option>
      ))}
    </select>
  )
}
