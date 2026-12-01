# HarvestShield — Kolar Tomato Data Research Note

**Version:** 1.0  
**Status:** Source reconnaissance and analysis plan; raw daily series not yet downloaded or validated.  
**Prototype scope:** Tomatoes in the Kolar APMC catchment, Karnataka; historical seasons 2024 and 2025; cumulative weather and market-price assessment; one settlement after season close.

## Executive finding

The data path is plausible, but we are not yet at a point to set a real price floor or rainfall trigger. AGMARKNET is the primary candidate for daily Kolar tomato market observations; the National Water Data Portal lists IMD district-wise daily observed rainfall as a downloadable dataset. The source pages establish availability and useful fields, but the underlying daily files still need to be obtained, filtered, quality-checked, and aligned to farmer-confirmed tomato season dates.[doc1][doc2]

A published Kolar APMC study covering January 2008–December 2025 reports large historical variability in tomato prices and arrivals, supporting the choice of market for a prototype—not validating insurance terms.[doc3] A separate 2024–2025 quarterly summary gives indicative market-level price medians, but it is not a substitute for daily records and some 2025 reporting periods are incomplete.[doc4]

## Data sources and status

| Component | Candidate source | What is confirmed | Status / caveat |
|---|---|---|---|
| Tomato price and arrivals | AGMARKNET daily Commodity-wise Daily Report; market-level records | Daily records include report date, state, district, market, commodity, variety, arrivals, minimum, maximum and modal price; price is INR/quintal in the described dataset.[doc2] | The referenced India Data Portal mirror reports coverage 2019–2025 but indicates its datastore is inactive and its data retrieval/update metadata is from 2025. Use the live AGMARKNET extraction route or obtain a current licensed/exported file; do not assume the mirror is complete or current.[doc2] |
| Price cross-check | Kolar APMC quarterly summary, 2024–2025 | 2024 quarterly median modal prices: ₹1,000, ₹1,270, ₹1,460, ₹1,495/quintal. 2025: ₹600, ₹660, ₹1,600, ₹1,400/quintal.[doc4] | Useful only as a directional check. Counts of reporting days are 343 in 2024 and 241 in 2025; 2025 Oct–Dec has 29 days vs 80 in 2024. It is not a complete daily time series or policy baseline.[doc4] |
| Rainfall | NWIC National Water Data Portal, IMD Rainfall Daily dataset | The portal describes observed IMD rainfall and lists a downloadable district-wise daily CSV resource.[doc1] | Need retrieve the file, inspect schema/coverage, isolate Kolar, and verify daily completeness for 2024–2025. District aggregation is a broad proxy, not a farm-level rainfall measurement.[doc1] |
| Higher-resolution rainfall | IMD Data Service Portal / station data | IMD provides historical-data access, station lists, availability and cost-estimate routes; registration is required to obtain data through the portal.[doc5] | Check whether suitable Kolar-area stations and the required years are available; compare station coverage with the district series before choosing a trigger input.[doc5] |

## What the preliminary price evidence says

A peer-reviewed-journal article summary using monthly Kolar APMC data for 2008–2025 reports average monthly arrivals of 195,376.47 quintals and a modal-price coefficient of variation of 71.59%; it also describes seasonal variation in arrivals and prices.[doc3] This supports studying both price depth and persistence rather than relying on a single-day price observation. It does not establish farmer-level realized prices or an insurable threshold.

The quarterly summary shows why we must preserve reporting-day counts and avoid comparing incomplete periods as though they were full quarters. For example, its Q4 2025 median is based on 29 reporting days, compared with 80 for Q4 2024.[doc4]

**No baseline is recommended yet.** A defensible price floor needs a defined tomato grade/variety, market catchment, sales window, price statistic, units, reporting coverage rule, and grower/insurer agreement. The two seasons 2024 and 2025 are a prototype backtest sample, not enough history by themselves to price a production insurance product.

## Proposed analysis protocol

### 1. Agree the exposure and season calendar

Before aggregating data, confirm with several Kolar tomato growers, a local horticulture/agronomy advisor, and the intended distribution partner:
- which villages/farmer catchment the Kolar APMC price represents;
- tomato variety/grade and typical selling route;
- planting/transplanting and harvest windows for each relevant crop cycle;
- whether the price observation window should cover harvest weeks only or a specified full sales window;
- whether multiple crop cycles in a calendar year should be separate season IDs.

Do not treat calendar years 2024 and 2025 automatically as crop seasons. Apply the same crop-calendar logic to each historical season once stakeholders confirm it.

### 2. Build and audit the price panel

Request/export daily AGMARKNET records for Karnataka → Kolar district → Kolar market → Tomato for the confirmed date windows in 2024 and 2025. Retain raw rows and source metadata. Normalize date, market spelling, variety/grade, units, arrivals and modal/min/max prices. Flag duplicate rows, zero or missing prices, impossible values, unreported days, and variety changes. Do not silently fill missing prices.

Recommended initial descriptive outputs:
- valid observations and reporting-day coverage by month/week/season;
- weekly median of daily modal price, alongside daily minimum/maximum and arrivals;
- robust distribution summaries (median, quartiles, lower-tail percentiles) by season and harvest window;
- side-by-side 2024/2025 charts with missing periods marked;
- sensitivity to all-variety vs a consistent variety/grade subset, if the source supports that split.

A candidate cumulative price index, after fixing the policy terms, is:

`seasonPriceShortfall = Σ(weight_k × max(floorPrice − weeklyIndexPrice_k, 0))`

`priceBenefit = coveredQuantity × seasonPriceShortfall`

Weights, quantity unit, floor, missing-week treatment, and cap are policy choices to agree and backtest—not values to infer from the summary table.

### 3. Build and audit the rainfall panel

Download the NWIC/IMD district-wise daily rainfall CSV and filter to Kolar for the same stakeholder-confirmed crop-season windows. Record the dataset version/download date, field names, units, missing-value codes, date coverage, and whether figures are district totals or station observations. Compare against suitable IMD station observations if obtainable. Keep missing days distinct from zero-rain days.

Start with exploratory rainfall summaries only: seasonal total, weekly totals, dry-spell lengths, rainfall by candidate crop-growth window, and missingness. Do not set a payout threshold from annual totals alone. District-level rainfall may poorly represent individual farms; quantify that limitation and explore station/grid sources before any real underwriting use.[doc1][doc5]

A possible cumulative deficit score for discussion is:

`seasonDeficitScore = Σ(windowWeight_j × max(windowRainfallThreshold_j − observedRainfall_j, 0))`

The crop windows, rainfall thresholds, weights, trigger curve, spatial aggregation and payout cap require agronomic calibration and stakeholder review. Treat this expression as a research design, not a validated tomato-risk model.

### 4. Backtest and decide

For each season, calculate separate price and rainfall scores, then test candidate terms using the same rules for both years. Show component outcomes and combined capped outcome. Include sensitivity tests for baseline choice, market coverage, missing observations, district-vs-station rainfall, and price variety/grade. With only two seasons, describe results as illustrative historical scenarios, not actuarial validation.

## Data-quality and product risks to resolve

- **Index basis risk:** a market or district index may differ from a particular farmer’s farm-gate price or rainfall exposure.
- **Market composition:** daily APMC modal prices can reflect changing quality, variety, arrivals and trader mix; an all-tomato index may not track each insured grower’s sale price.
- **Missingness:** market reporting gaps and rainfall-data gaps must have pre-agreed rules; missing must never be treated as a zero price or zero rainfall by default.
- **Season definition:** tomato may have multiple planting/harvest cycles; align index windows to actual exposure rather than calendar-year boundaries.
- **Data rights:** confirm the permitted use, redistribution and commercial licensing conditions for any extracted series before deployment or product use. The India Data Portal mirror says its license is not specified.[doc2]
- **Regulatory boundary:** this research and any testnet demonstration are not an insurance offer, pricing approval, or authorization to collect premiums or pay claims.

## Immediate work queue

1. Obtain the raw daily AGMARKNET Kolar tomato file for the selected 2024 and 2025 crop windows; preserve a source copy and extraction date.
2. Download the NWIC district-wise daily IMD rainfall CSV; inspect Kolar records, years, units and missingness.
3. Ask local growers/advisor to identify relevant crop cycles, villages, grades and harvest windows.
4. Create a cleaned, traceable dataset plus an audit log; only then generate charts and season metrics.
5. Review candidate index definitions and backtests with local agricultural and insurance expertise before setting illustrative thresholds.
6. Update the demo configuration and contract inputs only after the chosen terms and data treatment are documented.

## Source references

[doc1] National Water Data Portal, “Rainfall Daily IMD” dataset and district-wise daily CSV resource.  
[doc2] India Data Portal, “APMC arrivals and prices (Agmarknet)” metadata and extraction-page reference.  
[doc3] Ramachandra VA, Nagaraju Y, Siddeshwari Tamgond, “Tomato arrivals and price dynamics in APMC market, Kolar,” *International Journal of Research in Agronomy*, 2026, summary of 2008–2025 monthly series.  
[doc4] ACROP, “Four years of tomato prices at Kolar APMC,” quarterly median modal prices and reporting-day counts for 2022–2025.  
[doc5] India Meteorological Department Data Service Portal, historical data access, station list and availability/cost routes.
