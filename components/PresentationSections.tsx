"use client";

import { useMemo, useState } from "react";

type Props = { onSignup?: (name: string) => void; showPartFour?: boolean };

const initialPrices = [500, 400, 250, 300];

export default function PresentationSections({ onSignup, showPartFour = true }: Props) {
  const [name, setName] = useState("Raghav");
  const [season, setSeason] = useState("2025");
  const [floor, setFloor] = useState(450);
  const [coveredQty, setCoveredQty] = useState(180);
  const [prices, setPrices] = useState(initialPrices);
  const [rainfall, setRainfall] = useState(310);
  const [rainfallTrigger, setRainfallTrigger] = useState(320);
  const [weatherBenefit, setWeatherBenefit] = useState(12000);
  const [cap, setCap] = useState(50000);
  const [result, setResult] = useState<null | { price: number; weather: number; total: number }>(null);
  const [signedUp, setSignedUp] = useState(false);

  const priceShortfall = useMemo(() => {
    const avgShortfall = prices.reduce((sum, value) => sum + Math.max(floor - value, 0), 0) / prices.length;
    return Math.round(avgShortfall * coveredQty);
  }, [prices, floor, coveredQty]);

  function runSettlement() {
    const weather = rainfall <= rainfallTrigger ? weatherBenefit : 0;
    const total = Math.min(priceShortfall + weather, cap);
    setResult({ price: priceShortfall, weather, total });
  }

  function signUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSignedUp(true);
    onSignup?.(name);
  }

  return (
    <main className="hs-presentation">
      <section className="hs-section hs-live" id="live-demo">
        <p className="hs-eyebrow"> · LIVE DEMO</p>
        <h1>Let&apos;s walk through it as {name || "Raghav"}</h1>
        <div className="hs-demo-grid">
          <ol className="hs-steps">
            <li><b>1</b><span><strong>Sign up for the demo</strong><small>Name and farm details stay in this browser.</small></span></li>
            <li><b>2</b><span><strong>Set a price floor</strong><small>Example: ₹{floor} per dozen; {coveredQty} dozen covered.</small></span></li>
            <li><b>3</b><span><strong>Accumulate the season</strong><small>Price observations and rainfall are assessed together.</small></span></li>
            <li><b>4</b><span><strong>Close the season</strong><small>No payout on a single bad day or price reading.</small></span></li>
            <li><b>5</b><span><strong>Settle once</strong><small>Demo-token payout preview + customer alert preview.</small></span></li>
          </ol>

          <div className="hs-phone" aria-live="polite">
            <div className="hs-phone-head"><span className="hs-avatar">HS</span><span><b>HarvestShield</b><small>demo · simulated</small></span></div>
            <div className="hs-chat">
              <div className="hs-bubble hs-controls">
                <b>Demo controls</b>
                <small>Illustrative inputs only; no live feeds, messages, or funds.</small>
                <form onSubmit={signUp} className="hs-signup">
                  <input aria-label="Demo farmer name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Farmer name" />
                  <button type="submit">{signedUp ? "Demo signup saved" : "Sign up for demo"}</button>
                </form>
                <label>Season
                  <select value={season} onChange={(e) => setSeason(e.target.value)}><option>2024</option><option>2025</option></select>
                </label>
                <div className="hs-fields">
                  <label>Floor ₹/dozen<input type="number" value={floor} onChange={(e) => setFloor(Number(e.target.value))} /></label>
                  <label>Covered dozen<input type="number" value={coveredQty} onChange={(e) => setCoveredQty(Number(e.target.value))} /></label>
                  <label>Season rainfall mm<input type="number" value={rainfall} onChange={(e) => setRainfall(Number(e.target.value))} /></label>
                  <label>Rain trigger mm<input type="number" value={rainfallTrigger} onChange={(e) => setRainfallTrigger(Number(e.target.value))} /></label>
                  <label>Weather benefit ₹<input type="number" value={weatherBenefit} onChange={(e) => setWeatherBenefit(Number(e.target.value))} /></label>
                  <label>Payout cap ₹<input type="number" value={cap} onChange={(e) => setCap(Number(e.target.value))} /></label>
                </div>
                <p className="hs-price-label">Season price readings (₹/dozen)</p>
                <div className="hs-price-inputs">{prices.map((price, index) => <input key={index} aria-label={`Price reading ${index + 1}`} type="number" value={price} onChange={(e) => setPrices(prices.map((p, i) => i === index ? Number(e.target.value) : p))} />)}</div>
                <button className="hs-run" type="button" onClick={runSettlement}>Close season &amp; calculate</button>
              </div>
              {result && <>
                <div className="hs-bubble"><b>Season {season} result · preview</b><p>Price component: ₹{result.price.toLocaleString("en-IN")}</p><p>Weather component: ₹{result.weather.toLocaleString("en-IN")}</p><strong>Total: ₹{result.total.toLocaleString("en-IN")}</strong><small>Illustrative calculation only. No token transfer.</small></div>
                <div className="hs-receipt"><span>✓</span><b>Season settlement calculated</b><small>Customer alert preview for {name || "farmer"}</small><code>HarvestShield · demo only</code></div>
              </>}
              {!result && <div className="hs-bubble hs-hint">Run the demo to calculate one cumulative season-end result.</div>}
            </div>
          </div>

          <aside className="hs-try"><h2>Try it yourself</h2><a href="#live-demo">Edit the demo inputs above</a><p>The prototype combines cumulative price shortfalls and a season rainfall trigger. The website does not send WhatsApp messages or execute a blockchain payout yet.</p></aside>
        </div>
      </section>

      {showPartFour && (
        <>
          <section className="hs-section hs-flow" id="how-it-works">
        <p className="hs-eyebrow">PART 4 · HOW IT WORKS</p>
        <h2>From seasonal market and weather data to a season-end payout</h2>
        <div className="hs-flow-grid">
          <div className="hs-sources"><article><b>₹</b><span><strong>Market prices</strong><small>Illustrative Kolar tomato observations</small></span></article><article><b>☔</b><span><strong>Weather</strong><small>Season rainfall input · data source to validate</small></span></article><article><b>◈</b><span><strong>Farm / crop data</strong><small>Farm location and tomato season, entered for demo</small></span></article></div>
          <div className="hs-flow-card"><b>⇄</b><strong>Data review</strong><small>Sources are checked before settlement</small></div><div className="hs-flow-card hs-contract"><b>▤</b><strong>Smart contract</strong><small>Records season rule and result</small></div><div className="hs-flow-card"><b>◉</b><strong>Crypto payout</strong><small>Test token in demo; local payout partner can be fallback</small></div><div className="hs-flow-card"><b>◌</b><strong>Customer alert</strong><small>Preview only; WhatsApp integration not connected</small></div>
        </div>
        <p className="hs-rule"><strong>Rule:</strong> accumulate price and weather results across the season → calculate once after season-end. Conflicting data → manual review; no automatic payout in this prototype.</p>
          </section>

          <section className="hs-section hs-why" id="why-these-pieces">
        <p className="hs-eyebrow">PART 4 · WHY WE CHOSE EACH PIECE</p>
        <h2>Each component addresses a farmer need</h2>
        <div className="hs-table-wrap"><table><thead><tr><th>Technology</th><th>Why it belongs</th><th>Farmer need addressed</th></tr></thead><tbody>
          <tr><th>Public market + weather data</th><td>Provides auditable inputs for the agreed seasonal calculation.</td><td>Transparency: the same index and rule can be checked.</td></tr>
          <tr><th>Satellite / crop monitoring (planned)</th><td>Could add localized crop-condition evidence after validation.</td><td>Better farm-level relevance; not connected in this MVP.</td></tr>
          <tr><th>Blockchain smart contract</th><td>Can record the agreed rule and season-end result.</td><td>Audit trail; does not guarantee a correct index or legal coverage.</td></tr>
          <tr><th>Demo token / future payout token</th><td>Shows an on-chain payout path using test tokens only.</td><td>Crypto-first option where usable; never treat demo tokens as money.</td></tr>
          <tr><th>Off-chain app backend</th><td>Keeps farmer identity and contact details off-chain.</td><td>Privacy; personal information is not written to the public chain.</td></tr>
          <tr><th>WhatsApp / local payout rail (planned)</th><td>Can deliver notices or a familiar fallback payout.</td><td>Familiar access; neither messaging nor UPI is integrated yet.</td></tr>
        </tbody></table></div>
        <p className="hs-disclaimer">Presentation prototype only. Inputs, thresholds, benefits, and outputs are illustrative—not validated insurance terms or historical Kolar data.</p>
          </section>
        </>
      )}

      <style jsx>{`
        .hs-presentation{font-family:Arial,Helvetica,sans-serif;color:#18271f;background:#fff}.hs-section{padding:42px max(28px,calc((100% - 1180px)/2));}.hs-eyebrow{color:#f5a234;font-weight:800;letter-spacing:.16em;margin:0 0 12px}.hs-section h1,.hs-section h2{font-size:clamp(28px,4vw,44px);line-height:1.1;margin:0 0 28px}.hs-live{background:#1e4b39;color:#fff}.hs-live h1{border:1px dashed #7f9d8d;padding:10px 0 24px}.hs-demo-grid{display:grid;grid-template-columns:1.05fr 1fr .52fr;gap:30px;align-items:center}.hs-steps{list-style:none;margin:0;padding:0;display:grid;gap:20px}.hs-steps li{display:flex;align-items:center;gap:16px}.hs-steps li>b{background:#f5a234;color:#18271f;border-radius:50%;width:48px;height:48px;display:grid;place-items:center;font-size:22px;flex:none}.hs-steps span,.hs-phone-head span{display:grid;gap:4px}.hs-steps strong{font-size:20px}.hs-steps small{color:#d0ded6;font-size:15px}.hs-phone{background:#e8eee9;border:8px solid #101915;border-radius:36px;padding:8px;max-width:360px;width:100%;margin:auto;min-height:510px;color:#1b2922}.hs-phone-head{background:#1e4b39;color:white;border-radius:20px 20px 0 0;padding:12px;display:flex;gap:9px;align-items:center;font-size:12px}.hs-phone-head small{color:#d2e0d7}.hs-avatar{background:#f5a234;color:#173428;border-radius:50%;padding:8px;font-weight:800}.hs-chat{padding:10px 4px;display:grid;gap:10px}.hs-bubble{background:white;border-radius:12px;padding:12px;font-size:13px;box-shadow:0 1px 3px #0001}.hs-bubble p{margin:7px 0}.hs-bubble small,.hs-receipt small{display:block;color:#64746a;font-size:11px;margin-top:5px}.hs-signup{display:flex;gap:6px;margin:10px 0}.hs-signup input,.hs-fields input,.hs-price-inputs input,.hs-controls select{min-width:0;width:100%;border:1px solid #bdcbc2;border-radius:6px;padding:7px;background:#fff;color:#18271f}.hs-signup button,.hs-run{border:0;border-radius:7px;background:#f5a234;color:#18271f;font-weight:700;padding:8px;cursor:pointer}.hs-controls label{font-size:11px;display:grid;gap:4px;margin-top:6px}.hs-fields{display:grid;grid-template-columns:1fr 1fr;gap:6px}.hs-fields label{font-size:10px}.hs-price-label{font-size:11px;margin:10px 0 5px}.hs-price-inputs{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}.hs-price-inputs input{padding:6px;font-size:11px}.hs-run{width:100%;margin-top:10px}.hs-receipt{background:white;border-radius:12px;padding:18px;display:grid;justify-items:center;gap:6px;text-align:center}.hs-receipt>span{background:#1e4b39;color:white;border-radius:50%;padding:10px}.hs-receipt code{font-size:10px;color:#557062}.hs-hint{color:#5b6e62}.hs-try h2{font-size:24px;margin-bottom:16px}.hs-try a{color:#ffa52e;font-weight:800}.hs-try p{margin-top:60px;color:#d4dfd8;line-height:1.45}.hs-flow h2,.hs-why h2{margin-bottom:38px}.hs-flow-grid{display:grid;grid-template-columns:1.35fr repeat(4,1fr);gap:18px;align-items:center}.hs-sources{display:grid;gap:14px}.hs-sources article{background:#20513e;color:white;border-radius:10px;padding:17px;display:flex;align-items:center;gap:18px;min-height:82px}.hs-sources article>b{font-size:28px}.hs-sources article span{display:grid;gap:6px}.hs-sources small{color:#d4e0d9}.hs-flow-card{min-height:180px;border-radius:10px;background:#16251e;color:#fff;padding:18px 12px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:14px}.hs-flow-card>b{font-size:30px}.hs-flow-card small{color:#d4dfd8}.hs-flow-card.hs-contract{background:#f5a234;color:#18271f}.hs-contract small{color:#26342c}.hs-rule{color:#20513e;font-weight:700;margin:26px 0 0;font-size:18px}.hs-why{padding-top:50px}.hs-table-wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;min-width:700px}th,td{border:1px solid #cbd8d0;padding:14px;text-align:left;line-height:1.35}thead th{background:#20513e;color:white;font-size:17px}tbody th{font-weight:700}tbody tr:nth-child(odd){background:#fbfcfb}.hs-disclaimer{font-size:13px;color:#64746a;margin-top:18px}@media(max-width:900px){.hs-demo-grid{grid-template-columns:1fr 1fr}.hs-try{grid-column:1/-1}.hs-try p{margin-top:16px}.hs-flow-grid{grid-template-columns:1fr 1fr}.hs-sources{grid-column:1/-1}}@media(max-width:600px){.hs-section{padding:30px 18px}.hs-demo-grid,.hs-flow-grid{grid-template-columns:1fr}.hs-try{grid-column:auto}.hs-phone{max-width:390px}.hs-flow-card{min-height:125px}.hs-section h1,.hs-section h2{font-size:30px}}
      `}</style>
    </main>
  );
}
