import { http, fallback, createConfig } from "wagmi";
import { polygon } from "wagmi/chains";
import { metaMask } from "wagmi/connectors";

// The only place the network is chosen
export const activeChain = polygon
const rpcUrls = [
  "https://polygon-bor-rpc.publicnode.com",
  "https://polygon.drpc.org",
]

declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}

export const config = createConfig({
  chains: [activeChain],
  connectors: [
    metaMask({
      dappMetadata: {
        name: "Any NFT",
        url: window.location.origin,
        iconUrl: `${window.location.origin}/favicon.ico`,
      },
    }),
  ],
  transports: {
    [activeChain.id]: fallback(rpcUrls.map((url) => http(url))),
  },
})
