# Any NFT

Blockchain marketplace website where you can create, buy and sell NFTs.

An NFT can represent anything, including tokenized physical items. Its name, description, price and image link are stored on-chain; the image itself is hosted by the creator (Dropbox).

## Features

- Mint an NFT from a Dropbox image link, listed for sale or not (price 0)
- Marketplace of NFTs for sale
- Home page showing the NFTs your wallet owns
- List, delist, buy and burn
- Network page for choosing the blockchain
- Admin page (`/admin/`) for the contract owner: pause, royalty, mint limit, ownership

## EVM

Built upon Ethereum Virtual Machine (EVM).

Blockchains currently supported:
- Polygon

## Requirements

- Node 20.19+ or 22.12+
- Yarn 1.x
- MetaMask wallet
- POL for gas and purchases

## Getting started

```
yarn install
yarn start
```

Open http://localhost:3000

| Command | What it does |
| --- | --- |
| `yarn start` | Development server |
| `yarn build` | Type check, then production build into `build/` |
| `yarn preview` | Serve the production build locally |
| `yarn audit` | Check dependencies for vulnerabilities |

A "chunks are larger than 500 kB" warning during build is expected. There are no automated tests.

## Deployment

Host the `build/` folder on any static host. The host must serve `index.html` for unknown paths, so links such as `/marketplace/` work.

## Project layout

| Path | Purpose |
| --- | --- |
| `blockchain/` | Solidity contract, already deployed |
| `src/config/networks.ts` | Central list of networks |
| `src/config/properties.json` | Contract addresses |
| `src/config/wagmi.ts` | Wallet and server connection settings |
| `src/config/prop-reader.tsx` | `useActiveNetwork()`, the selected network |
| `src/config/abi.ts` | Contract interface definition |
| `src/utilities/contract-interface.tsx` | All contract reads |
| `src/pages/` | One file per page (writes live in the page files) |
| `src/components/`, `src/styles/` | UI pieces and SCSS |

## Adding a network

1. Deploy the contract to the network.
2. Add its address to `src/config/properties.json`.
3. Add an entry to `src/config/networks.ts` with `chain`, `icon`, `contractAddress` and `rpcUrls`.

The first entry is the default. Currency symbol, network name and branding come from the entry.

## Contract: known limitations

The deployed contract cannot be edited. Fixing these needs a new deployment:

- `transferFunds` is public, so anyone can withdraw any balance held by the contract.
- When a listing is removed, the listing moved into its place keeps its old position number. Later delisting or buying it may fail or remove the wrong listing.
- `purchaseNFT` requires more than price plus fee. The site sends about 1% extra, which stays in the contract.

## Notes for a new AI chat

Read this whole file first, then ask for the files you need.

**Intent**
- A simple marketplace where anyone can mint, buy and sell NFTs for anything.
- Later: network agnostic. Keep names and wording free of any specific network; network details belong in `networks.ts`.

**How to work with the owner**
- Copy/paste workflow: give only changed files, each with its full path. No zip files or downloads.
- Present files in a side page with a copy button and a short instruction per file.
- Change 1 or 2 files per batch, more only when they must change together to build. Each batch must build.
- Summaries: 1 sentence for small changes, 2-3 for large ones.
- Keep existing comments.
- Keep `properties.json` as the home of contract addresses.
- Do not try to connect a wallet. The owner tests and pastes errors.
- Be concise. When asked for a plan, give it without code and wait for approval.

**Current state**
- Migrated from Create React App to Vite; `yarn audit` reported 0 vulnerabilities.
- React 19, TypeScript 6, wagmi 3, viem 2, ethers 6 (formatting only), react-router 7, SCSS.
- Uses the newer wagmi names (`useConnection`, `mutate`).
- Network is chosen on `/network/`; wallets on unlisted networks see a "Wrong Network" screen.

**Possible next improvements**
- Show success, failure and pending messages for transactions (currently console only).
- Show form validation errors on screen (currently console only).
- Send the exact fee needed on purchase.
- Split the large JavaScript bundle.
- Add tests.

## License

MIT
