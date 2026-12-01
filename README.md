# HarvestShield MVP

Presentation prototype for cumulative **season-end** weather + market-price protection for Kolar tomato growers. It includes a Next.js one-page demo, a Hardhat Solidity settlement recorder, local tests, and a Sepolia deployment script.

> **Demo only:** no real insurance, underwriting, verified historical data, customer backend, messaging, premiums, escrow, or payouts. Seeded 2024/2025 values are illustrative. Contract records an amount due; it does not transfer funds.

## Requirements

- Node.js 20+ and npm
- MetaMask with a separate demo account (only needed for wallet interaction)
- A Sepolia RPC endpoint and test ETH (only needed for public deployment)

## Run the webpage

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The calculator and sample signup/message preview work without a wallet or deployed contract.

## Compile and test the contract locally

```bash
npm run contract:compile
npm run contract:test
```

The tests cover combined/capped settlement, independent risk components, pre-season settlement rejection, duplicate settlement rejection, and oracle access control.

## Configure Sepolia deployment

1. Copy `.env.example` to `.env.local`.
2. Create a **separate demo wallet** in MetaMask. Never share its recovery phrase/private key.
3. Fund it with Sepolia test ETH from a faucet you choose.
4. Obtain an RPC URL from a provider account you control.
5. Set `SEPOLIA_RPC_URL` and `DEPLOYER_PRIVATE_KEY` in `.env.local` locally. Keep the private key out of Git and chat.
6. Deploy:

```bash
npm run contract:deploy:sepolia
```

7. Copy the printed contract address into `NEXT_PUBLIC_CONTRACT_ADDRESS` in `.env.local`.
8. Restart the dev server, select MetaMask's Sepolia network, then use **Record settlement on Sepolia**.

The same wallet is set as admin and oracle for this demo. For real deployment, separate roles, independently sourced/oracle-verified data, robust access control, audits, privacy review, and insurance/regulatory partners are required.

## Historical replay behavior

The UI uses 2024/2025 labels but seeded quarterly values are fictional illustrative inputs, not downloaded historical observations. Historical dates are allowed on-chain so a season replay can be created and settled immediately on Sepolia. This is a historical demo record, **not** evidence that a live policy was active during that season.

The sample calculation:
- Weather stress = accumulated rainfall deficit / illustrative expected rainfall × 10,000 basis points.
- Price shortfall = average interval shortfall below the editable floor (₹/quintal).
- Weather component = fixed demo benefit if stress reaches the trigger.
- Price component = price shortfall × covered quantity.
- Amount due = minimum of combined components and the cap.

This is a deliberately simple demonstration formula. It is not actuarially validated. A real index requires verified daily market and rainfall series, consistent crop/harvest windows, coverage completeness rules, and farmer/agronomy/insurer review.

## Folder map

```text
app/          Next.js route, layout, styles
components/   Signup, seasonal calculator, wallet and result UI
contracts/   Solidity seasonal settlement recorder
lib/          Demo series, calculations, chain client
scripts/      Sepolia deployment script
test/         Hardhat contract tests
docs/         Supplied product/research materials and demo deck
```

## Local configuration and safety

`.env.local` is ignored by Git. Do not commit private keys, RPC secrets, real farmer data, or personal customer details. Signup data is stored only in the browser's local storage for the presentation demo.
