import { useConnection, useSwitchChain } from "wagmi"
import { useActiveNetwork } from "../config/prop-reader.tsx"
import { networks } from "../config/networks.ts"

export default function NetworkMain() {
  const { chain } = useActiveNetwork()
  const { isConnected, chainId } = useConnection()
  const { mutate: switchChain, isPending, error } = useSwitchChain()

  // A connected wallet can be on a network that is not in the list
  const isUnsupported = isConnected && !networks.some((network) => network.chain.id === chainId)

  return (
    <div className="wallet-connect-container">
      <h3>Network</h3>
      <p>Choose which network to use.</p>
      <select
        className="network-selector"
        aria-label="Network"
        value={isUnsupported ? "" : chain.id}
        disabled={isPending}
        onChange={(event) => switchChain({ chainId: Number(event.target.value) })}
      >
        {isUnsupported && <option value="" disabled>Select a network</option>}
        {networks.map((network) => (
          <option key={network.chain.id} value={network.chain.id}>
            {network.chain.name}
          </option>
        ))}
      </select>
      {error && <p>Could not switch. Change the network in your wallet.</p>}
    </div>
  )
}
