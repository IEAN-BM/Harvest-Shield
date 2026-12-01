# HarvestShield MVP Implementation Blueprint

## Decision: deployment and wallet approach

**Recommended for this project:** a standalone TypeScript web app + Hardhat for the contract lifecycle + MetaMask with a dedicated demo account + Ethereum Sepolia for the public test deployment.

This is a little more setup than a browser-only deploy, but keeps contract compilation, local tests, deployment scripts, and the eventual website integration in one repeatable project. Ethereum.org currently recommends Sepolia for application development; Hoodi is aimed at validator and protocol testing.[doc2]

### Options

| Approach | Setup | Best use | Trade-off |
|---|---|---|---|
| Remix + MetaMask + Sepolia | Lowest; browser-based | Quick manual compile, deploy, and demo | Deployment and interaction are less repeatable; website integration is a separate step.[doc3] |
| Hardhat + MetaMask + Sepolia | Moderate; project-based | This MVP: TypeScript app, automated tests, scripted deployment, later website integration | Requires Node/tooling setup and a dedicated wallet/RPC configuration.[doc1][doc3] |
| Foundry + Sepolia | Moderate; command-line/Rust toolchain | Solidity-focused testing and advanced fuzz/invariant tests | Less aligned with the TypeScript-first web app workflow.[doc4] |
| Local chain only | No public deployment | Fast feature iteration and rehearsal | Other people cannot inspect the deployment on a public explorer.[doc2] |

Use a separate demo wallet, never share its recovery phrase or private key, and never put secrets in source control. Testnet assets are intended for testing, but faucets and availability can vary.[doc1][doc2]

## Proposed project shape

```text
harvestshield/
├── app/                         # Web pages and API routes
│   ├── page.tsx                 # One-page MVP: intro, signup, prototype, product details
│   ├── layout.tsx
│   └── api/                     # Optional demo signup/message endpoints
├── components/                  # Sections, forms, settlement result card
├── contracts/
│   └── HarvestShieldSeasonalSettlement.sol
├── scripts/
│   └── deploy.ts
├── test/                        # Contract settlement and access-control tests
├── lib/                         # Settlement math, validation, chain client helpers
├── public/                      # Logo and static assets
├── .env.example                 # Names/placeholders only; no secrets
├── .gitignore                   # Excludes local secrets and build output
└── README.md
```

## MVP behavior

1. Explain HarvestShield and collect demo signups with consent.
2. Let the presenter load or edit **simulated** Kolar tomato season inputs for 2024 or 2025.
3. Calculate cumulative weather and price components off-chain for display; submit the final season result to the demo contract.
4. Contract records a single end-of-season settlement result, enforces the configured cap, and emits an event. It does not custody or transfer money.
5. Display the result and a simulated customer notification. Do not send real messages until a messaging provider and consent flow are approved.
6. Explain the product, illustrative assumptions, data limitations, and that the demo is not an offer of insurance.

## Build sequence

1. Confirm the project setup choices below.
2. Create the app shell and responsive one-page interface using simulated inputs.
3. Add and test the settlement contract locally; cover early settlement, duplicate settlement, independent weather/price effects, and cap behavior.
4. Connect the UI to the local contract and rehearse the full presenter flow.
5. Deploy the tested demo contract to Sepolia, verify the source where supported, and connect the webpage to the public test deployment.[doc2][doc3]
6. Replace simulated values only after obtaining and checking the underlying market and rainfall data.

## Approval gate before implementation

Before installing dependencies or adding tools, confirm:

- **Web app:** Next.js App Router + TypeScript (recommended), or plain HTML for the fastest disposable demo.
- **Contract workflow:** Hardhat (recommended for repeatable TypeScript integration) or Remix (fastest manual deployment).
- **Wallet:** MetaMask dedicated demo account; create and secure it locally.
- **Network:** local development first, then Sepolia testnet.
- **Signup/message:** browser-only demo storage and a simulated message preview initially; no external messaging integration.

No wallet secrets, RPC keys, or customer personal data should be sent in chat.