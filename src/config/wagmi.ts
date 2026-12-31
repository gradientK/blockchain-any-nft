import { http, fallback, createConfig } from "wagmi";
import type { Chain } from "viem";
import { metaMask } from "wagmi/connectors";
import { networks } from "./networks.ts";

export const activeChain = networks[0].chain

declare module 'wagmi' {
  interface Register {
    config: typeof config
  }
}

export const config = createConfig({
  chains: networks.map((network) => network.chain) as [Chain, ...Chain[]],
  connectors: [
    metaMask({
      dappMetadata: {
        name: "Any NFT",
        url: window.location.origin,
        iconUrl: `${window.location.origin}/favicon.ico`,
      },
    }),
  ],
  transports: Object.fromEntries(
    networks.map((network) => [
      network.chain.id,
      fallback(network.rpcUrls.map((url) => http(url))),
    ]),
  ),
})
