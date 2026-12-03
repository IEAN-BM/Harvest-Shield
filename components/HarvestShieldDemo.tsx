"use client";

import { FormEvent, useMemo, useState } from "react";
import { calculateSettlement, DemoSeason, demoSeries } from "@/lib/demo";
import { authorizeSettlement, connectDemoWallet } from "@/lib/chain";
import { getAddress, isAddress } from "ethers";

type Signup = { name: string; email: string; phone: string };

const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function HarvestShieldDemo() {
  const [season, setSeason] = useState<DemoSeason>("2024");
  const [priceFloor, setPriceFloor] = useState(1300);
  const [quantity, setQuantity] = useState(10);
  const [weatherTrigger, setWeatherTrigger] = useState(1500);
  const [weatherBenefit, setWeatherBenefit] = useState(1500);
  const [maxPayout, setMaxPayout] = useState(5000);
  const [result, setResult] = useState<ReturnType<typeof calculateSettlement> | null>(null);
  const [signup, setSignup] = useState<Signup | null>(null);
  const [formMessage, setFormMessage] = useState("");
  const [wallet, setWallet] = useState("");
  const [farmerWallet, setFarmerWallet] = useState("");
  const [chainMessage, setChainMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const input = useMemo(() => ({ season, priceFloor, coveredQuantity: quantity, weatherTrigger, weatherBenefit, maxPayout }), [season, priceFloor, quantity, weatherTrigger, weatherBenefit, maxPayout]);
  const current = result ?? calculateSettlement(input);
  const data = demoSeries[season];

  function runDemo() {
    setResult(calculateSettlement(input));
    setChainMessage("");
  }

  function saveSignup(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const value = { name: String(fd.get("name") || ""), email: String(fd.get("email") || ""), phone: String(fd.get("phone") || "") };
    localStorage.setItem("harvestshield-demo-signup", JSON.stringify(value));
    setSignup(value);
    setFormMessage(`Demo signup saved in this browser. Message preview prepared for ${value.name}.`);
    e.currentTarget.reset();
  }

  async function connectWallet() {
    try {
      const connected = await connectDemoWallet();
      setWallet(connected.address);
      setChainMessage(`Wallet connected: ${connected.address}`);
    } catch (err) {
      setChainMessage(err instanceof Error ? err.message : "Wallet connection failed.");
    }
  }

  async function writeOnChain() {
    if (!signup?.email) {
      setChainMessage("Save the demo signup first; its email will receive the settlement notification.");
      return;
    }
    if (!isAddress(farmerWallet)) {
      setChainMessage("Enter a valid farmer payout wallet address for Sepolia.");
      return;
    }
    setBusy(true);
    setChainMessage("Authorize this demo result in your wallet; the backend will submit the Sepolia transactions.");
    try {
      const connected = await connectDemoWallet();
      setWallet(connected.address);
      const authorization = {
        season,
        farmerWallet: getAddress(farmerWallet),
        email: signup.email,
        priceFloor,
        quantity,
        weatherTrigger,
        weatherBenefit,
        maxPayout,
        issuedAt: Date.now()
      };
      const signature = await authorizeSettlement(connected.signer, authorization);
      setChainMessage("Wallet authorization received; processing settlement and email…");
      const response = await fetch("/api/settlements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...authorization, signature })
      });
      const saved = await response.json();
      if (!response.ok) throw new Error(saved.error || "Settlement request failed.");
      const calc = calculateSettlement(input);
      setResult(calc);
      setChainMessage(
        `Sepolia payout complete: ${saved.amountPaid} HSD to ${authorization.farmerWallet}. Policy #${saved.policyId}; transaction ${saved.transactionHash}. ` +
        (saved.notificationSent ? `Email sent to ${signup.email}.` : saved.message)
      );
    } catch (err) {
      setChainMessage(err instanceof Error ? err.message : "Could not complete the settlement.");
    } finally { setBusy(false); }
  }

  return <main>
    <header className="shell nav">
      <a className="brand" href="#"><span className="brand-mark">H</span> HarvestShield</a>
      <nav className="navlinks"><a href="#how">How it works</a><a href="#prototype">Prototype</a><a href="#product">Product</a></nav>
      <a className="pill" href="#prototype">Kolar • Tomato • Demo</a>
    </header>

    <section className="shell hero">
      <div>
        <span className="pill">SEASONAL AGRICULTURAL PROTECTION</span>
        <h1>One season.<br/>Two risks.<br/><span style={{color:"#739b71"}}>One settlement.</span></h1>
        <p>HarvestShield demonstrates cumulative protection against rainfall stress and a sustained fall in tomato market prices—with assessment at season end, not after every bad day.</p>
        <div className="actions"><a className="btn" href="#prototype">Run the prototype</a><a className="btn secondary" href="#how">Explore the model</a></div>
        <p style={{fontSize:12}}>Presentation MVP only. Sample figures are simulated, not validated insurance terms.</p>
      </div>
      <div className="hero-card">
        <span className="pill" style={{background:"#ffffff20",color:"#fff"}}>CUMULATIVE SEASON MODEL</span>
        <div className="big">Weather + price</div>
        <div>Aggregate through the crop season; settle once after the season closes.</div>
        <div className="metric-row"><div className="metric"><small>Market example</small><strong>Kolar APMC, Karnataka</strong></div><div className="metric"><small>Crop demo</small><strong>Tomatoes</strong></div></div>
      </div>
    </section>

    <section id="signup" className="section">
      <div className="shell">
        <div className="section-head"><span className="pill">01 • INTRODUCTION & SIGN-UP</span><h2>Protection designed around the whole season.</h2><p>Signup details stay in this browser. If you run a Sepolia settlement, the saved email is sent to the configured email provider for a demo notification.</p></div>
        <form className="signup" onSubmit={saveSignup}>
          <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" required placeholder="Demo customer"/></div>
          <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required placeholder="name@example.com"/></div>
          <div className="field"><label htmlFor="phone">Phone (optional)</label><input id="phone" name="phone" placeholder="+91…"/></div>
          <button className="btn" type="submit">Sign up for demo</button>
        </form>
        {formMessage && <p className="status">{formMessage}</p>}
        {signup && <div className="notice" style={{marginTop:14}}>Message preview: “Hello {signup.name}, your HarvestShield seasonal protection demo is ready. This is a presentation prototype, not an insurance policy.”</div>}
      </div>
    </section>

    <section id="prototype" className="section">
      <div className="shell">
        <div className="section-head"><span className="pill">02 • INTERACTIVE PROTOTYPE</span><h2>Replay a season and see the cumulative result.</h2><p>Editable coverage and trigger assumptions are signed by the operator wallet; the backend recomputes the seeded result before submitting it to the test contract. 2024 and 2025 are historical-season replay labels; the rainfall and price interval values below are illustrative, not audited raw observations.</p></div>
        <div className="demo-layout">
          <div className="card">
            <div className="form-grid">
              <div className="field"><label htmlFor="season">Season replay</label><select id="season" value={season} onChange={e=>{setSeason(e.target.value as DemoSeason);setResult(null)}}><option value="2024">2024</option><option value="2025">2025</option></select></div>
              <div className="field"><label htmlFor="floor">Illustrative price floor (₹/quintal)</label><input id="floor" type="number" min="0" value={priceFloor} onChange={e=>setPriceFloor(Number(e.target.value))}/></div>
              <div className="field"><label htmlFor="quantity">Covered quantity (quintals)</label><input id="quantity" type="number" min="1" value={quantity} onChange={e=>setQuantity(Number(e.target.value))}/></div>
              <div className="field"><label htmlFor="trigger">Weather stress trigger (basis points)</label><input id="trigger" type="number" min="0" max="10000" value={weatherTrigger} onChange={e=>setWeatherTrigger(Number(e.target.value))}/></div>
              <div className="field"><label htmlFor="benefit">Weather benefit (₹)</label><input id="benefit" type="number" min="0" value={weatherBenefit} onChange={e=>setWeatherBenefit(Number(e.target.value))}/></div>
              <div className="field"><label htmlFor="cap">Combined payout cap (₹)</label><input id="cap" type="number" min="1" value={maxPayout} onChange={e=>setMaxPayout(Number(e.target.value))}/></div>
              <div className="field"><label htmlFor="farmer-wallet">Farmer payout wallet (Sepolia)</label><input id="farmer-wallet" value={farmerWallet} onChange={e=>setFarmerWallet(e.target.value)} placeholder="0x…"/></div>
            </div>
            <h3 style={{fontFamily:"Manrope",marginTop:20}}>Illustrative interval inputs</h3>
            <div className="form-grid">
              {data.rainObserved.map((rain,i)=><div key={i} className="card" style={{padding:12}}><small style={{color:"#68776e"}}>Period {i+1}</small><div style={{fontSize:13,marginTop:5}}>Rain {rain} / {data.rainExpected[i]} mm</div><div style={{fontSize:13}}>Modal price ₹{data.modalPrices[i].toLocaleString("en-IN")}/q</div></div>)}
            </div>
            <p className="status">The seeded interval series is code-defined for repeatable demos; edit the thresholds above to explore outcomes.</p>
            <div className="actions"><button className="btn" onClick={runDemo}>Calculate season settlement</button><button className="btn secondary" onClick={connectWallet}>Connect operator wallet</button></div>
            {wallet && <p className="status">Connected wallet: {wallet}</p>}
            <button className="btn" style={{marginTop:10}} disabled={busy} onClick={writeOnChain}>{busy ? "Processing Sepolia settlement…" : "Pay demo tokens & email notification"}</button>
            {chainMessage && <p className="status">{chainMessage}</p>}
          </div>
          <div className="card result">
            <span className="pill" style={{background:"#ffffff20",color:"#fff"}}>SEASON-END RESULT • {season}</span>
            <div className="result-number">{inr(current.amountDue)}</div><small>Illustrative amount due; execution pays the same number in valueless HSD test tokens.</small>
            <div style={{marginTop:22}}>
              <div className="resultline"><span>Cumulative weather stress</span><strong>{current.weatherStress} bp</strong></div>
              <div className="resultline"><span>Weather component</span><strong>{inr(current.weatherPayout)}</strong></div>
              <div className="resultline"><span>Average weighted price shortfall</span><strong>₹{current.priceShortfallPerUnit}/q</strong></div>
              <div className="resultline"><span>Price component</span><strong>{inr(current.pricePayout)}</strong></div>
              <div className="resultline"><span>Combined cap</span><strong>{inr(maxPayout)}</strong></div>
            </div>
            <div className="notice" style={{marginTop:17}}>Cumulative rainfall stress and below-floor price intervals contribute to one season-level calculation. A single interval does not cause immediate settlement.</div>
            {signup && <div className="chainbox">Settlement notification will be emailed to {signup.email} after a successful Sepolia transaction.</div>}
          </div>
        </div>
        <div className="notice" style={{marginTop:18}}>For the testnet flow, the operator wallet signs the submitted inputs; a server-only oracle wallet creates and settles the policy using a funded HSD test-token reserve. The farmer wallet receives valueless demo tokens. No real funds or insurance payouts are involved. A farmer/season replay can be settled only once.</div>
      </div>
    </section>

    <section id="how" className="section">
      <div className="shell">
        <div className="section-head"><span className="pill">03 • HOW SETTLEMENT WORKS</span><h2>Accumulate, assess, settle once.</h2><p>The prototype separates the weather and price components, then applies a combined maximum. Real indices, crop windows, thresholds, and data providers remain to be validated.</p></div>
        <div className="grid3">
          <article className="card"><div className="icon">🌧</div><h3>Weather accumulation</h3><p>Compare observed rainfall against an illustrative expected profile across the season. Deficits accumulate into a stress score; payout is considered only at close.</p></article>
          <article className="card"><div className="icon">📉</div><h3>Market-price accumulation</h3><p>For each interval, measure the tomato modal-price shortfall below an illustrative floor. The demo averages interval shortfalls and multiplies by covered quantity.</p></article>
          <article className="card"><div className="icon">✓</div><h3>Single season settlement</h3><p>Combine both components, apply the cap, and make one HSD test-token transfer after season close. No real funds or live insurance claims are involved.</p></article>
        </div>
      </div>
    </section>

    <section id="product" className="section">
      <div className="shell">
        <div className="section-head"><span className="pill">04 • PRODUCT & NEXT ITERATION</span><h2>A credible demo now; evidence-led product later.</h2><p>HarvestShield is an insurtech concept for farmers exposed to climate and market volatility. Blockchain is optional infrastructure for traceable rules and settlement records—not the product itself.</p></div>
        <div className="grid3">
          <article className="card"><h3>What this MVP proves</h3><p>A cumulative two-risk calculation, backend-authorized test-token payout, settlement event, and email notification on a public testnet.</p></article>
          <article className="card"><h3>What remains simulated</h3><p>Historical observations, agronomic triggers, price baseline, covered quantity, token value, insurance underwriting, compliance, and real payment rails.</p></article>
          <article className="card"><h3>Next evidence to gather</h3><p>Raw daily Kolar APMC price/arrival records; Kolar-area rainfall series; crop calendars and villages from local growers; index validation; and insurer/regulatory partners.</p></article>
        </div>
        <div className="notice" style={{marginTop:20}}><strong>Presentation disclaimer:</strong> This software is a non-commercial prototype, not an insurance offer, policy, quote, underwriting decision, or claim-payment system. Sample data and outputs are fictional illustrations and are not validated historical findings or financial advice.</div>
      </div>
    </section>
    <footer className="shell footer">HarvestShield presentation MVP • Kolar tomato seasonal replay • No real customer data, funds, or claims.</footer>
  </main>;
}
