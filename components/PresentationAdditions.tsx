"use client";

export default function PresentationAdditions() {
  return (
    <>
      <section className="hs-addition hs-how" id="how-it-works-addition">
        <p className="hs-kicker">HOW IT WORKS</p>
        <h2>From seasonal market and weather data to one season-end payout</h2>
        <div className="hs-flow">
          <div className="hs-sources">
            <article><b>₹</b><span><strong>Market price</strong><small>Kolar tomato price index · demo inputs</small></span></article>
            <article><b>☔</b><span><strong>Weather</strong><small>Rainfall observations · source to validate</small></span></article>
            <article><b>◈</b><span><strong>Farm and crop data</strong><small>Farm location and covered tomato season</small></span></article>
          </div>
          <div className="hs-card">
            <svg viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
              <path d="m19 29-3 3a8 8 0 0 1-11-11l8-8a8 8 0 0 1 11 0" />
              <path d="m29 19 3-3a8 8 0 0 1 11 11l-8 8a8 8 0 0 1-11 0" />
              <path d="m17 31 14-14" />
            </svg>
            <strong>Data review</strong>
            <small>Check coverage and conflicting sources</small>
          </div>
          <div className="hs-card hs-card-featured">
            <svg viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d="M12 5h17l8 8v30H12z" />
              <path d="M29 5v9h8M18 22h13M18 28h13M18 34l4-3 3 3 6-5" />
            </svg>
            <strong>Smart contract</strong>
            <small>Applies the agreed cumulative season rule</small>
          </div>
          <div className="hs-card">
            <svg viewBox="0 0 48 48" width="42" height="42" fill="currentColor" aria-hidden="true">
              <path d="M4 17 24 6l20 11v4H4zm4 5h5v15h4V22h5v15h4V22h5v15h4V22h5v15h3v5H5v-5h3z" />
            </svg>
            <strong>Payout</strong>
            <small>One settlement after season close</small>
          </div>
          <div className="hs-card">
            <svg viewBox="0 0 48 48" width="42" height="42" fill="none" stroke="currentColor" strokeWidth="2.8" aria-hidden="true">
              <path d="M7 10a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v20a5 5 0 0 1-5 5H23l-10 8v-8h-1a5 5 0 0 1-5-5z" />
              <path d="m17 22 5 5 10-11" />
            </svg>
            <strong>Customer alert</strong>
            <small>Demo preview; messaging not connected</small>
          </div>
        </div>
        <p className="hs-rule"><b>Rule:</b> accumulate price and weather results through the season → calculate once after the season ends. Conflicting data → manual review.</p>
        <p className="hs-note">Prototype only: data feeds, oracle, token transfer, and customer messaging are not connected in this section.</p>
      </section>

      <section className="hs-addition hs-why" id="why-these-pieces-addition">
        <p className="hs-kicker"> WHY WE CHOSE EACH PIECE</p>
        <h2>Each component answers a farmer need</h2>
        <div className="hs-table-wrap">
          <table>
            <thead><tr><th>Technology</th><th>Why</th><th>Farmer need it answers</th></tr></thead>
            <tbody>
              <tr><th>Public price and weather data</th><td>Auditable inputs for the agreed seasonal calculation</td><td>Transparency: the same index can be checked</td></tr>
              <tr><th>Satellite images + crop monitoring</th><td>Could add localized crop-condition evidence after validation</td><td>Relevance: better evidence for farm conditions</td></tr>
              <tr><th>Blockchain smart contract</th><td>Records the agreed rule and season-end result</td><td>Auditability: settlement follows the recorded rule</td></tr>
              <tr><th>Demo token / future payout token</th><td>Demonstrates the crypto payout path with test tokens</td><td>Access: crypto-first where usable; fallback rails where needed</td></tr>
              <tr><th>Off-chain backend</th><td>Keeps farmer identity and contact details off-chain</td><td>Privacy: personal information is not public on-chain</td></tr>
              <tr><th>WhatsApp / local payout partner</th><td>Planned notification and optional familiar payout route</td><td>Convenience: no new app or crypto expertise required for fallback</td></tr>
            </tbody>
          </table>
        </div>
        <p className="hs-note">Presentation prototype. Inputs, thresholds, and benefits remain illustrative—not validated insurance terms or verified historical data.</p>
      </section>

      <style jsx>{`
        .hs-addition{font-family:Arial,Helvetica,sans-serif;color:#18271f;padding:44px max(26px,calc((100% - 1180px)/2));}
        .hs-kicker{color:#f5a234;font-weight:800;letter-spacing:.16em;margin:0 0 12px}
        .hs-addition h2{font-size:clamp(28px,4vw,42px);line-height:1.12;margin:0 0 30px}
        .hs-flow{display:grid;grid-template-columns:1.35fr repeat(4,1fr);gap:16px;align-items:center}
        .hs-sources{display:grid;gap:14px}.hs-sources article{background:#20513e;color:#fff;border-radius:10px;padding:16px;display:flex;align-items:center;gap:16px;min-height:82px}
        .hs-sources article>b{font-size:28px}.hs-sources article span{display:grid;gap:6px}.hs-sources small{color:#d4e0d9}
        .hs-card{min-height:180px;border-radius:10px;background:#16251e;color:#fff;padding:18px 14px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:12px}
        .hs-card svg{flex:none}.hs-card small{color:#d4dfd8;line-height:1.4}.hs-card-featured{background:#f5a234;color:#18271f}.hs-card-featured small{color:#26342c}
        .hs-rule{color:#20513e;font-weight:700;margin:24px 0 0;font-size:18px}.hs-note{font-size:13px;color:#64746a;margin-top:14px}
        .hs-table-wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;min-width:700px}th,td{border:1px solid #cbd8d0;padding:14px;text-align:left;line-height:1.35}thead th{background:#20513e;color:white;font-size:16px}tbody th{font-weight:700}tbody tr:nth-child(odd){background:#fbfcfb}
        @media(max-width:900px){.hs-flow{grid-template-columns:1fr 1fr}.hs-sources{grid-column:1/-1}}
        @media(max-width:600px){.hs-addition{padding:30px 18px}.hs-flow{grid-template-columns:1fr}.hs-card{min-height:120px}.hs-addition h2{font-size:30px}}
      `}</style>
    </>
  );
}

