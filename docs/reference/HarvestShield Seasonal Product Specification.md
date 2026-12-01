# HarvestShield — Seasonal Hybrid Insurance MVP

**Status:** Product and technical design for a presentation/testnet MVP. Not an offer of insurance, production underwriting, or legal advice.

## 1. Product summary

HarvestShield is a proposed seasonal parametric protection product for agricultural producers. Each policy can cover two independent risks:

1. **Natural-occurrence risk:** a pre-agreed weather or remote-sensing index crosses its season-level threshold.
2. **Selling-price risk:** a crop- and market-specific price index for the defined sales window ends below the policy's agreed floor.

Both components accumulate across their pre-agreed observation windows during the insured farming season, but are assessed and settled **once**, after season end and acceptance of the final data report. There are no event-by-event or daily payouts. If both cumulative triggers qualify, their benefits are added and capped by the policy maximum.

The blockchain records policy terms, the authorized final data report, the calculation result, and the settlement status. It does not itself verify weather, determine whether the product is legally insurance, or deliver local-currency payments. Those depend on approved data/oracle and regulated payment/insurance partners.

## 2. What the presentation deck contributes

The uploaded Team 6 deck names the concept **HarvestShield** and proposes weather data, satellite-derived signals, market-price data, an oracle, a smart contract, and farmer notifications. Its example uses an Alphonso mango farmer, a ₹450/dozen price floor, 180 covered dozen, and a ₹250/dozen reference price to illustrate a ₹36,000 price-gap benefit. The deck also proposes limiting price exposure to 40% of harvest and notes buyer pre-purchase arrangements as a possible risk control.

This specification keeps those as **illustrative demo inputs**, but changes the settlement timing: rather than paying during the season, the final season index is used and the policy settles once at season close. The specific country, crop, market series, thresholds, cover share, premium, and legal structure remain design decisions; the deck's figures are not validated insurance terms.

## 3. MVP scope and explicit exclusions

### In scope
- One demo season and one sample crop/region configuration.
- Two independently visible trigger components: weather and price.
- A single end-of-season settlement per policy.
- A Solidity contract that stores policy terms and emits an auditable settlement result.
- A simple presentation webpage with signup, prototype controls/status, and product/how-it-works sections.
- A demo customer notification after a settlement event, with contact data kept off-chain.
- Testnet-only demonstration using fictional/sample policies and clearly labeled simulated data.

### Not in scope for the demo
- Collecting premiums or holding customer funds in the contract.
- Sending real insurance benefits, mobile-money transfers, UPI payments, or bank transfers.
- Automated underwriting, actuarial pricing, AI decisions, or verified satellite analysis.
- Production oracle infrastructure, a claims/dispute service, or a guarantee of protection.
- Enrolling real farmers or collecting sensitive farm/identity data.
- Launching across CEMAC, ECOWAS, Europe, or multiple regulatory jurisdictions at once.

## 4. Product rules and calculation

Each policy has its own agreed terms, including a price floor, covered quantity, weather threshold, weather benefit, and combined maximum payout. Terms must be fixed before the insured season begins and must not be editable after enrollment in a production design.

### Price component

Let:
- `floorPrice` = the agreed price floor per covered unit;
- `indexPrice_k` = the approved market-price index for interval `k` within the defined sales window;
- `w_k` = the pre-agreed interval weight, with all weights summing to 1;
- `coveredQuantity` = the quantity insured under the policy.

For the cumulative design, divide the agreed sales window into fixed weekly (or dekadal) intervals. Let `indexPrice_k` be the approved Kolar tomato market index for interval `k`, and let `w_k` be pre-agreed interval weights that sum to 1. Calculate the cumulative season shortfall per unit as:

`cumulativePriceShortfall = Σ[w_k × max(floorPrice - indexPrice_k, 0)]`

`priceBenefit = cumulativePriceShortfall × coveredQuantity`

This aggregates both the depth and persistence of below-floor prices; no interval causes an immediate payout. The index definition must state the eligible market(s), tomato variety/grade, unit conversion, observation dates, currency, price statistic, weights, source, missing-data handling, and who resolves a data outage. A sale price from one shipment is not automatically the season index.

### Natural-occurrence component

For a cumulative rainfall design, divide the crop calendar into pre-agreed critical growth windows. For each window `j`, calculate `rainfallDeficit_j = max(0, rainfallThreshold_j - observedRainfall_j)` using the agreed spatial aggregation and official/validated data source. Then calculate a season aggregate, for example `weightedDeficit = Σ[v_j × rainfallDeficit_j]`, where `v_j` are fixed weights. The contract can compare this aggregate to a policy threshold and apply a pre-agreed tiered or proportional weather benefit. Excess-rainfall or heat-stress measures can be added as separately defined cumulative indices; do not mix unlike units without normalization.

For the MVP skeleton, the oracle can submit a season aggregate (or a precomputed weather score), and the contract can compare it against the agreed threshold. This is a demo rule, not a validated agronomic trigger. Calibrate crop-specific windows, thresholds, weights, spatial aggregation, missing-data handling, and payout curve with historical observations and local agronomic input. Do not label pests or disease as covered unless an objective, independently verifiable index and terms are defined.

### One-time end-of-season settlement

`grossBenefit = weatherBenefitIfTriggered + priceBenefit`

`payoutDue = min(grossBenefit, policyMaximumPayout)`

The contract accepts settlement only after the policy's season end and only once. Both components are recorded separately for transparency. The MVP contract stores an amount due in an abstract integer unit; it does **not** transfer that amount or represent a real fiat payout.

## 5. Data and oracle policy

The source-of-truth report is a season-end report containing at least:
- policy identifier and season identifier;
- final weather aggregate and methodology/version;
- final price index and methodology/version;
- source references and observation window;
- report timestamp and signer identity;
- data-quality/status flag.

For a demo, an authorized oracle account submits a manually prepared scenario. For production, a single owner-controlled data signer is insufficient. Design for independent source checks, signed reports, stale/missing-data rules, a challenge window, and an independent review path for source disagreement. The deck's proposed human review can be represented in the future workflow, but it must have published authority, timelines, and rules; it must not be an undocumented discretionary denial mechanism.

Avoid putting farmer names, phone numbers, email addresses, exact home addresses, or precise farm coordinates on a public chain. Use a pseudonymous policy reference on-chain and keep the identity/contact mapping in a protected off-chain system with consent and retention controls.

### 5.1 Kolar 2024–2025 data research status

Initial source reconnaissance identifies AGMARKNET daily market records as the candidate source for Kolar tomato prices and arrivals; the described fields include report date, market, commodity/variety, arrivals, and minimum/maximum/modal prices in INR per quintal. The referenced India Data Portal mirror reports 2019–2025 coverage but its datastore is inactive, so obtain a fresh export from the official AGMARKNET extraction route or confirm another authorized source before analysis.[doc2]

The National Water Data Portal lists an IMD district-wise daily rainfall CSV. Obtain and inspect the raw file for Kolar coverage, dates, units, missing codes, and completeness; district-level rainfall is a spatially coarse proxy and should be compared with suitable local station data where available.[doc1][doc5]

A published Kolar APMC study summary reports substantial long-term variation in monthly tomato prices and arrivals over 2008–2025; a separate quarterly summary provides indicative 2024–2025 medians but has uneven reporting coverage, including only 29 reporting days in 2025 Q4 versus 80 in 2024 Q4.[doc3][doc4] These findings justify further analysis but do not determine a policy baseline or validated trigger.

**Decision gate:** Do not set the price floor, rainfall threshold, payout curve, or production terms until daily series are acquired and audited, crop-season windows are confirmed with local growers/agronomic input, and candidate rules are backtested. Calendar years 2024 and 2025 are analysis labels until the actual tomato crop cycles are confirmed. See the separate *HarvestShield Kolar Tomato Data Research Note* for the extraction and QA plan.

## 6. Customer journey and 4-section webpage

### Section 1 — Intro + signup
- Headline: “Seasonal protection for weather shocks and weak farm-gate prices.”
- Explain plainly that weather and a market-price index are assessed over the whole season and that any eligible benefit is calculated once at season end.
- Signup form: name, contact channel, country/region, crop, and consent. For a presentation prototype, collect only a test contact or use fake sample profiles; do not request farm coordinates or identity documents.
- Show a clear notice that signup is for product updates/demo participation, not insurance enrollment or a promise of cover.

### Section 2 — Live prototype / contract demo
- Display network, contract address, current demo season status, sample policy terms, and transaction links when available.
- Provide a “Run season-end scenario” control for the authorized demo operator: choose a sample policy, enter the final weather aggregate and season price index, review the projected split, then submit the oracle report.
- Show each stage: season open → season ended → data report submitted → one-time calculation → settlement recorded.
- Display weather benefit, price benefit, cap applied, total amount due, and whether payment is simulated or actually integrated. The MVP contract emits a result; the website can send a **clearly labeled demo message** to the test customer after observing the event.
- Keep email/phone and message delivery off-chain. Never place contact information in a transaction or event.

### Section 3 — How the cover works / example
Use a simple timeline graphic or cards (no need to imply continuous payments):
1. Agree policy terms before the season.
2. Observe the defined weather and price indices during the season.
3. At season close, submit the final verified report.
4. Calculate both components once, apply the policy cap, and record the result.
5. A licensed/authorized partner handles any real payout; the demo only simulates notification/payment unless a real integration is separately approved.

Illustrative price example from the deck: floor ₹450/dozen, final season index ₹250/dozen, 180 dozen covered → price component ₹36,000 before weather benefit and the policy cap. Label as illustrative only. Replace the deck's single-day price with the agreed season-level index in a real contract.

### Section 4 — Product details, trust, and next steps
- Explain trigger definitions, index sources, season dates, caps, exclusions, data review, and payout timing.
- State who underwrites and funds the risk, who operates the oracle, and which regulated entity handles distribution/claims/payment—these are unresolved until partner and jurisdiction choices are made.
- Add privacy and contact details, a demo disclaimer, and a “pilot interest” call to action.
- Future content can include sample policy terms, a payout calculator, pilot geography/crop, partner logos only with permission, and a transparent data-source status page.

## 7. Suggested MVP system architecture

- **Frontend:** existing Next.js + TypeScript + React app; four page sections described above.
- **Backend:** Next.js API routes for signup, consent, demo message queue, and listening/processing for contract events. Keep secrets and contact records server-side.
- **Database:** existing PostgreSQL/Supabase + Prisma, if that is the current project environment. Store demo signup/contact and off-chain delivery status; do not store secrets or personal data on-chain.
- **Contract:** minimal Solidity policy/settlement recorder, deployed to a testnet only after choosing the network and wallet approach.
- **Oracle:** for MVP, a manually authorized demo signer; no automatic real-world data ingestion in the first deploy.
- **Messaging:** demo-only email/WhatsApp message adapter after provider and credentials are selected. Until approved, show an in-page preview or simulated “message queued” state.
- **Payment:** no real payment rail in the first MVP. Settlement events state a result due, not a transfer sent.

No new npm package, plugin, API provider, oracle, messaging service, or deployment tool should be added until the project owner approves the specific choice.

## 8. Proposed demo API flow

- `POST /api/signup` — validate consent and save contact details off-chain.
- `POST /api/demo/settlements` — privileged demo-only endpoint to prepare a scenario; never expose oracle/admin secrets in the browser.
- Oracle/admin wallet submits final values to the contract after season end.
- Backend watches the contract's `PolicySettled` event, maps the policy reference to an opted-in demo contact, and queues a clearly labeled notification.
- `GET /api/demo/status/:policyId` — return safe policy/settlement status for the UI.

Protect privileged routes with authentication and rate limits before any public demo. For the first presentation, a local admin button and simulated data may be safer and simpler than a public endpoint.

## 9. Roles and controls

- **Product/admin operator:** creates demo policies and controls the test oracle.
- **Oracle signer:** submits final season data after season end.
- **Farmer/customer:** signs up off-chain; wallet connection should be optional for a low-tech demo.
- **Backend:** stores consent/contact and triggers demo messaging from observed contract events.
- **Insurer/underwriter (future):** prices, bears, and legally issues cover only after jurisdictional approval and a licensed partner arrangement.

Production controls to design before launch: separation of admin/oracle authority, key management, oracle outage recovery, dispute/review process, emergency pause, monitoring, event reconciliation, and independent smart-contract review.

## 10. Unresolved product decisions before a real pilot

1. First jurisdiction and licensed carrier/underwriting structure.
2. Pilot crop, eligible farmer segment, season dates, geography, and distribution partner.
3. Exact weather/index rule and scientific calibration.
4. Price index source, market, grade, averaging method, reference window, currency, and treatment of missing or manipulated data.
5. Covered quantity evidence, maximum cover share, premium, deductibles, combined cap, and capital/reinsurance.
6. Data-disagreement review, customer appeal, and payment timeline after season close.
7. Privacy, consent, identity checks, retention, and cross-border data-transfer requirements.
8. Payment rail and who is legally responsible for payment.
9. Chain/network, oracle approach, account abstraction/wallet experience, and gas funding.

Do not deploy a real-money product or describe the MVP as live insurance until the relevant insurance, consumer-protection, data-protection, payments, and financial-promotion requirements have been reviewed by qualified local professionals and appropriate partners.

## 11. Delivery sequence

1. Confirm demo scope and first example geography/crop; keep figures explicitly illustrative.
2. Review the contract skeleton and approve a testnet/provider and wallet approach before adding tooling.
3. Build the four-section webpage with fictional/sample data and signup consent.
4. Connect the page to a local or testnet contract; display the one-time season-end result.
5. Add event-driven demo messaging with contact data kept off-chain.
6. Run tests for below/at/above thresholds, both triggers, cap behavior, early settlement rejection, duplicate settlement rejection, and unauthorized oracle calls.
7. Presentation rehearsal; keep all payouts and customer messages labeled simulated until separately implemented and approved.

## 12. Acceptance criteria for the presentation MVP

- A visitor can understand the two risks and the once-at-season-end settlement without technical knowledge.
- A test user can submit a demo signup and see clear consent/disclaimer language.
- An operator can run a sample season-end scenario and see weather and price components separately.
- The contract refuses settlement before season end and refuses a second settlement.
- The total result never exceeds the policy cap.
- The demo distinguishes “settlement recorded / amount due” from “money paid.”
- A customer message is either a visible preview or a clearly labeled simulated notification; contact data never appears on-chain.
- The UI identifies the network, contract address, and transaction when deployed.
