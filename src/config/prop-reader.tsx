import { useChainId } from "wagmi"
import { networks } from "./networks.ts"

// The selected network, or the default one if it is not in the list
export function useActiveNetwork() {
  const chainId = useChainId()
  return networks.find((network) => network.chain.id === chainId) ?? networks[0]
}
