# HarvestShield MVP — Build & Research Notes

**Status:** Presentation prototype package. Website and Solidity source are demo artifacts; not deployed, audited, insured, or connected to payment services.

## Decisions for the first demo
- **Location/crop:** Kolar APMC catchment, Karnataka, India; tomatoes.
- **Historical comparison labels:** 2024 and 2025. Treat these as calendar-year analysis periods until local growers confirm actual tomato crop cycles and harvest windows.
- **Settlement model:** cumulative weather and price signals; one final assessment after season end.
- **Data status:** source routes identified; raw 2024–2025 daily data have not been downloaded, cleaned, or audited in this work. Prototype values are manually entered illustrative inputs.

## Research snapshot

### Market prices
AGMARKNET is the appropriate first source for daily tomato market records. The dataset description identifies report date, state, district, market, commodity, variety, arrivals, minimum/maximum/modal prices, with prices in INR per quintal. Its India Data Portal mirror says coverage through 2025, but the datastore is inactive and the license is unspecified; use the official AGMARKNET daily report route or a verified authorized export, preserve the extraction date, and confirm use/redistribution permissions before incorporating data beyond a classroom/presentation demo.[doc1][doc2]

A published quarterly Kolar summary cited in the earlier research note is only a directional cross-check; it has reporting-coverage gaps and must not determine a policy baseline. The correct MVP step is to export daily observations for the specific agreed tomato sales windows, retain missing days as missing, and compute weekly or dekadal medians with coverage counts.[doc3]

### Rainfall
NWIC’s IMD district-wise daily rainfall resource has a direct CSV download and alternative CSV/TSV/JSON/XML dumps. It describes observed IMD rainfall, but its resource page says no license is provided and the preview may be unavailable. The Kolar series must be retrieved and checked for dates, units, missing values, and district naming before analysis.[doc4][doc5]

IMD’s Data Service Portal offers historical-data procurement and station availability routes; registration is needed for data through that portal, and commercial reproduction of material is not permitted without permission. Use district rainfall only as a broad exploratory proxy, not a farm-level measure.[doc6]

## Prototype behavior
The HTML page provides:
- Four sections: introduction/demo signup; interactive settlement calculator; seasonal process; product scope and caveats.
- Local-browser-only demo signup storage (no backend, no server transmission).
- Two cumulative-risk inputs: cumulative weather stress and price shortfall across intervals.
- Separate component amounts, combined cap, and a personalized in-page message preview.
- Clear labeling that results are simulated and not paid.

The Solidity contract is a test/demo recorder only. The oracle submits a cumulative weather score and cumulative weighted price shortfall per unit after the policy season ends. The contract gates settlement to after season end, allows one settlement, separates components, and caps the total. It does not accept premiums or transfer funds. The oracle metric is trusted; the contract does not fetch or verify source data.

## How to run the website
1. Download `harvestshield_mvp.html`.
2. Open it in a current web browser. No npm install or build step is required.
3. Enter scenario values and click **Calculate season-end result**.
4. Register a demo interest profile to personalize the message preview. Data stays in that browser’s local storage.

## Suggested sample presentation inputs
These are invented scenario inputs, not measured 2024/2025 results or recommended product terms:
- price floor: ₹1,400 per quintal
- season price index: ₹1,000 per quintal
- covered quantity: 10 quintals
- cumulative weather score: 7; trigger: 6
- weather benefit: ₹5,000
- combined cap: ₹10,000

Calculator result with those values: price component ₹4,000 + weather component ₹5,000 = illustrative amount due ₹9,000, below the ₹10,000 cap. It is a browser calculation only.

## Data acquisition and fast iteration queue
1. Export AGMARKNET daily tomato rows for Kolar market, Karnataka, for 2024-01-01 through 2025-12-31. Keep all varieties first, then inspect variety/grade mix; retain date, arrivals, modal/min/max and source metadata.
2. Download the NWIC district-wise IMD rainfall CSV and filter Karnataka → Kolar district → the same time period. Inspect units, duplicates, missing-day codes and completeness.
3. Because calendar years may contain multiple tomato cycles, get a quick season-window estimate from 2–3 local growers, a horticulture extension officer, or an agronomist. If unavailable for the presentation, use a clearly labeled provisional demo window and do not call it a validated crop calendar.
4. Create 2024 and 2025 monthly/weekly charts, reporting-day coverage, price summaries, rainfall totals, dry-spell summaries, and missingness. Do not impute missing values as zero.
5. Choose illustrative season-level inputs from observed data only after extraction; record all transformations and label the results exploratory.
6. Test the contract with local tools already in the project if present. Do not add packages/deployment tooling until the project owner approves the specific choice and confirms the repository/environment.
7. Deploy only to a testnet after confirming chain, wallet, RPC/deployment method, and getting explicit approval for any new dependency or service. Never use real funds or real farmer contact data in the demo.

## Next implementation checkpoint
Before contract deployment, confirm:
- Existing repo/project path and whether it is the Next.js `cemac-estate` project or a separate HarvestShield project.
- Preferred testnet and deployment method; no network has been selected.
- Whether the presentation should use the supplied illustrative example or wait for raw 2024–2025 exports.
- Whether the webpage remains a standalone file for the initial rehearsal or should be integrated into the existing Next.js app.

## References
[doc1] India Data Portal, AGMARKNET dataset description and field metadata.  
[doc2] AGMARKNET official daily report route is identified in the India Data Portal resource metadata; data mirror datastore inactive and license unspecified.  
[doc3] Earlier HarvestShield Kolar research note’s cited quarterly Kolar APMC summary; indicative only.  
[doc4] National Water Data Portal, “Rainfall Daily IMD” dataset and downloadable district-wise daily CSV.  
[doc5] NWIC resource metadata: CSV format, no license provided; CSV/TSV/JSON/XML dumps listed.  
[doc6] India Meteorological Department Data Service Portal; historical-data availability/procurement routes and reproduction limitations.