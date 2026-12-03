# HarvestShield MVP

Presentation prototype for cumulative **season-end** weather + market-price protection for Kolar tomato growers. It includes a Next.js demo, a backend-authorized Sepolia payout API, a Hardhat Solidity test-token payout contract, email notification, local tests, and a Sepolia deployment script.

> **Testnet demo only:** no real insurance, underwriting, verified historical data, premiums, escrow, or real-money payouts. The Sepolia contract transfers only valueless HSD demo tokens from a prefunded test-token reserve. Seeded 2024/2025 values are illustrative.

## Requirements

- Node.js 20+ and npm
- MetaMask with a separate demo account (only needed for wallet interaction)
- A Sepolia RPC endpoint and test ETH (only needed for public deployment)
- SMTP credentials for post-settlement email (only needed to send notifications)

## Run the webpage

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The calculator and signup work without a wallet, deployed contract, or SMTP configuration.

## Compile and test the contract locally

```bash
npm run contract:compile
npm run contract:test
```

The tests cover combined/capped token payout, reserve checks, duplicate policy rejection, pre-season settlement rejection, and oracle access control.

## Configure Sepolia deployment

1. Copy `.env.example` to `.env.local`.
2. Create a **dedicated server/deployer demo wallet**. Never share its recovery phrase/private key.
3. Fund it with Sepolia test ETH from a faucet you choose. This wallet pays contract gas, controls the reserve, and is the on-chain admin/oracle.
4. Obtain an RPC URL from a provider account you control.
5. Set `SEPOLIA_RPC_URL` and `DEPLOYER_PRIVATE_KEY` in `.env.local` locally. Keep the private key out of Git and chat.
6. Deploy:

```bash
npm run contract:deploy:sepolia
```

7. Copy the printed payout contract address into `PAYOUT_CONTRACT_ADDRESS` in `.env.local`. Set `ORACLE_OPERATOR_ADDRESS` to the public address of the wallet that will authorize demo settlements in MetaMask. The deployer key stays server-side.
8. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` in `.env.local`. These are used only for the post-settlement email.
9. Restart the dev server. Save a signup email, enter the farmer's Sepolia wallet address, connect the authorized operator wallet, and select **Pay demo tokens & email notification**. The operator signs the exact scenario and recipient; the server computes the seeded result, submits the policy and settlement transactions, then emails the result.

Deployment creates a test token, payout contract, and 100,000 HSD reserve. The server requires the RPC to be Sepolia and verifies its signer is the contract admin/oracle. The browser never receives the deployer key. Each farmer wallet can be settled once per season reference. Email failure is reported separately because it cannot undo a confirmed blockchain payout.

For presentation arithmetic only, an illustrative ₹1 payout maps to 1 HSD. HSD has no monetary value and cannot be redeemed. The browser sends the signed scenario assumptions; the backend recalculates the result from its seeded series rather than trusting browser-supplied payout metrics.

The operator wallet authorization is a demo safeguard, not production access control. The API is not a production oracle service: the source series and calculation are illustrative, there is no verified data ingestion, farmer onboarding backend, persistent audit log, operational key management, or production-grade abuse prevention. For real deployment, separate roles, independently sourced/oracle-verified data, robust access control, audits, privacy review, and insurance/regulatory partners are required.

## Historical replay behavior

The UI uses 2024/2025 labels but seeded quarterly values are fictional illustrative inputs, not downloaded historical observations. The payout contract accepts historical dates so a replay can be created and settled immediately on Sepolia. Each farmer/season replay is single-use. This is a historical demo record, **not** evidence that a live policy was active during that season.

The sample calculation:
- Weather stress = accumulated rainfall deficit / illustrative expected rainfall × 10,000 basis points.
- Price shortfall = average interval shortfall below the editable floor (₹/quintal).
- Weather component = fixed demo benefit if stress reaches the trigger.
- Price component = price shortfall × covered quantity.
- Amount due = minimum of combined components and the cap.

This is a deliberately simple demonstration formula. It is not actuarially validated. A real index requires verified daily market and rainfall series, consistent crop/harvest windows, coverage completeness rules, and farmer/agronomy/insurer review.

## Folder map

```text
app/          Next.js route, API, layout, styles
components/   Signup, seasonal calculator, wallet and result UI
contracts/    Solidity seasonal settlement and test-token contracts
lib/          Demo series, calculations, wallet authorization
scripts/      Sepolia deployment script
test/         Hardhat contract tests
docs/         Supplied product/research materials and demo deck
```

## Local configuration and safety

`.env.local` is ignored by Git. Do not commit private keys, RPC secrets, SMTP credentials, real farmer data, or personal customer details. Signup data is stored in browser local storage; the email is sent to the configured SMTP provider only when a settlement is requested. Names and email addresses are not written to the blockchain.
