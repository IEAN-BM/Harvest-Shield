# Implementation status and next iterations

## Included in this starter

- Responsive four-section HarvestShield landing page.
- Browser-local demo signup with an on-screen customer-message preview.
- 2024/2025 replay selection with illustrative rainfall/price intervals and editable thresholds, benefits, quantity, and cap.
- Cumulative season calculation displayed as separate weather and price components.
- Wallet connection and contract recording path for the authorized Sepolia demo wallet.
- Hardhat contract, deployment script, and local tests.
- `.env.example` with names only; no secrets.

## Deliberately not included

- Actual historical 2024/2025 data import or audit.
- Farmer accounts, database, backend signup, message delivery, live oracle, policy sales, payments, or insurance distribution.
- Audited production smart contract or real payout logic.

## Before the next iteration

1. Run install/build/tests locally and resolve environment-specific errors.
2. Review the sample UX and calculation with the project owner.
3. Obtain raw AGMARKNET and rainfall observations, then replace the clearly labeled synthetic series.
4. Decide the crop-cycle dates and reference market with Kolar growers/agronomy input.
5. Deploy after test results pass and a dedicated wallet/RPC are configured.
6. Verify the testnet contract source and rehearse the demo.
