import type { Chain } from "viem"
import { polygon } from "wagmi/chains"
import props from "./properties.json"
import polygonIcon from "../images/polygon-token.svg"

export type Network = {
  chain: Chain
  icon: string
  contractAddress: `0x${string}`
  rpcUrls: string[]
}

// The central list of available networks. The first one is the default.
export const networks: [Network, ...Network[]] = [
  {
    chain: polygon,
    icon: polygonIcon,
    contractAddress: props.POLYGON_MAINNET_ANYNFT_SMART_CONTRACT_ADDRESS as `0x${string}`,
    rpcUrls: [
      "https://polygon-bor-rpc.publicnode.com",
      "https://polygon.drpc.org",
    ],
  },
]
