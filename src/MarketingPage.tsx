import { useEffect, useState } from "react";
import { getJson, postJson } from "./api";

/*
  Marketing: brand health, where the ad money goes, and new ideas.
  Each idea ends in Scale, Change or Stop, with an owner, a budget and a date.
  Nothing here changes anything on Amazon or spends money.
*/

type Brand = { brandName: string; unitsSold: number; returnedUnits: number; returnRatePct: number | null; trustDefectRatePct: number | null; aplusCoveragePct: number | null; trustLabel: string; notMeasured: string[] };
type BudgetBrand = { brand: string; sales: number; adSpend: number; adSales: number; tacos: number | null; adReturn: { spend: number; contribution: number; ratio: number | null } };
type BudgetProduct = { asin: string; name: string; adSpend: number; adSales: number; action: "ROOM_TO_GROW" | "CUT" | "TOO_FEW" | "NO_COST" };
type Decision = "SCALE" | "CHANGE" | "STOP";
type Idea = {
  id: string; title: string; detail: string; owner: string; budget: number; dueDate: string | null; createdOn: string; score: number; open: boolean; due: boolean;
  decision: Decision | null; decidedOn: string | null; unit: { perUnit: number; breakEvenUnits: number | null; paybackMonths: number | null } | null;
};
type Data = { health: Brand[]; budget: { days: number; brands: BudgetBrand[]; products: BudgetProduct[] }; ideas: Idea[] };

const TRUST: Record<string, string> = { GOOD: "Good", WATCH: "Watch", POOR: "Poor", NOT_ENOUGH_DATA: "Too few sales to judge" };
const ACTION = { ROOM_TO_GROW: "Ads pay back: room to grow", CUT: "Ads lose money: cut bids", TOO_FEW: "Too few clicks to judge", NO_COST: "Add the product cost first" };
const DECIDED = { SCALE: "Scale", CHANGE: "Change", STOP: "Stopped" };
const rs = (v: number) => `₹${Math.round(v).toLocaleString("en-IN")}`;
const pct = (v: number | null) => (v === null ? "—" : `${v}%`);
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export default function MarketingPage({ sellerId }: { sellerId: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [again, setAgain] = useState(0);
  const reload = () => setAgain((n) => n + 1);

  useEffect(() => {
    let current = true;
    getJson<{ data: Data }>(`/api/marketing?sellerId=${sellerId}`)
      .then((r) => { if (current) { setData(r.data); setError(""); } })
      .catch(() => current && setError("Marketing could not be loaded."));
    return () => { current = false; };
  }, [sellerId, again]);

  if (!data) return error ? <div className="warning-card"><strong>{error}</strong></div> : <p>Loading…</p>;
  const { health, budget, ideas } = data;
  const due = ideas.filter((i) => i.due).length;

  return (
    <>
      <h1>Marketing</h1>
      {error ? <div className="warning-card"><strong>{error}</strong></div> : null}

      <h2>Brand health (last 30 days)</h2>
      {health.map((b) => (
        <section key={b.brandName} className="card">
          <h3>{b.brandName}: {TRUST[b.trustLabel] ?? b.trustLabel}</h3>
          <p>{b.unitsSold} units sold · {b.returnedUnits} returned · return rate {pct(b.returnRatePct)} · returns that hurt trust {pct(b.trustDefectRatePct)} · A+ pages {pct(b.aplusCoveragePct)}</p>
          <details><summary>Not measured yet ({b.notMeasured.length})</summary><p>{b.notMeasured.join(", ")}</p></details>
        </section>
      ))}

      <h2>Ad money (last {budget.days} days)</h2>
      <p className="section-note">Advice only. No budget or bid is changed from this page.</p>
      {budget.brands.filter((b) => b.sales > 0 || b.adSpend > 0).map((b) => (
        <section key={b.brand} className="card">
          <h3>{b.brand}</h3>
          <p>Sales {rs(b.sales)} · ad cost {rs(b.adSpend)} · ad cost as share of all sales {b.tacos === null ? "—" : `${Math.round(b.tacos * 100)}%`}</p>
          {b.adSpend - b.adReturn.spend >= 1 ? <p className="section-note">Worked out on {rs(b.adReturn.spend)} of {rs(b.adSpend)} ad cost. The rest is for products with no cost entered.</p> : null}
          <p><strong>{b.adReturn.ratio === null ? "Too little data to say if these ads pay back." : `Each ₹1 of ad cost brought back ₹${b.adReturn.ratio} of profit before ad cost. ${b.adReturn.ratio < 1 ? "The ads are losing money." : "The ads are paying back."}`}</strong></p>
        </section>
      ))}
      <details>
        <summary>Product by product ({budget.products.length})</summary>
        {budget.products.map((p) => (
          <p key={p.asin}><strong>{ACTION[p.action]}:</strong> {p.name} <span className="section-note">(ad cost {rs(p.adSpend)}, ad sales {rs(p.adSales)})</span></p>
        ))}
      </details>

      <h2>Ideas ({ideas.length})</h2>
      <p className="section-note">Once a month, give every open idea a decision: Scale, Change or Stop.{due ? ` ${due} waiting for a decision now.` : ""}</p>
      <NewIdea sellerId={sellerId} onSaved={reload} />
      {ideas.map((idea) => <IdeaCard key={`${idea.id}-${idea.decidedOn}-${idea.dueDate}`} sellerId={sellerId} idea={idea} onSaved={reload} />)}
    </>
  );
}

function Field({ label, value, onChange, type = "text", min }: { label: string; value: string; onChange: (v: string) => void; type?: string; min?: string }) {
  return <p><label>{label}<br /><input type={type} min={min} value={value} onChange={(e) => onChange(e.target.value)} style={{ width: "100%" }} /></label></p>;
}

const SCORES = [["demand", "Demand: will people buy it?"], ["profit", "Profit: will it earn well?"], ["brandFit", "Brand fit: does it suit your brand?"], ["ease", "Ease: how easy is it to do?"]] as const;
const MONEY = [["price", "Selling price (₹)"], ["landedCost", "Cost to get one unit ready (₹)"], ["fees", "Amazon fees per unit (₹)"], ["returnsCost", "Returns cost per unit (₹)"], ["investment", "Money needed to start (₹)"], ["monthlyUnits", "Units you expect to sell in a month"]] as const;

function NewIdea({ sellerId, onSaved }: { sellerId: string; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const set = (key: string) => (v: string) => setF((old) => ({ ...old, [key]: v }));
  const ready = Boolean(f.title?.trim() && f.owner?.trim() && f.dueDate && SCORES.every(([k]) => f[k]));

  async function save() {
    setBusy(true); setMsg("");
    try {
      await postJson(`/api/marketing/ideas?sellerId=${sellerId}`, {
        title: f.title, detail: f.detail, owner: f.owner, budget: f.budget, dueDate: f.dueDate,
        scores: Object.fromEntries(SCORES.map(([k]) => [k, f[k]])),
        economics: f.price ? Object.fromEntries(MONEY.map(([k]) => [k, f[k]])) : null
      });
      setF({}); setOpen(false); onSaved();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Could not save the idea."); }
    setBusy(false);
  }

  if (!open) return <p><button type="button" onClick={() => setOpen(true)}>Add an idea</button></p>;
  return (
    <section className="card">
      <Field label="Idea name" value={f.title ?? ""} onChange={set("title")} />
      <Field label="A line about it" value={f.detail ?? ""} onChange={set("detail")} />
      <Field label="Who owns it" value={f.owner ?? ""} onChange={set("owner")} />
      <Field label="Budget (₹)" type="number" min="0" value={f.budget ?? ""} onChange={set("budget")} />
      <Field label="Decide by" type="date" min={today()} value={f.dueDate ?? ""} onChange={set("dueDate")} />
      <p><strong>Score it from 1 (low) to 5 (high)</strong></p>
      {SCORES.map(([k, label]) => (
        <p key={k}><label>{label}{" "}
          <select value={f[k] ?? ""} onChange={(e) => set(k)(e.target.value)}>
            <option value="">Choose</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label></p>
      ))}
      <details>
        <summary>Money check (optional)</summary>
        {MONEY.map(([k, label]) => <Field key={k} label={label} type="number" min="0" value={f[k] ?? ""} onChange={set(k)} />)}
      </details>
      <p><button type="button" onClick={save} disabled={busy || !ready}>{busy ? "Saving…" : "Save the idea"}</button>{" "}<button type="button" onClick={() => setOpen(false)}>Cancel</button></p>
      {msg ? <p>{msg}</p> : null}
    </section>
  );
}

function IdeaCard({ sellerId, idea, onSaved }: { sellerId: string; idea: Idea; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [owner, setOwner] = useState(idea.owner);
  const [budget, setBudget] = useState(String(idea.budget));
  const [dueDate, setDueDate] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function decide(decision: Decision) {
    setBusy(true); setMsg("");
    try {
      await postJson(`/api/marketing/ideas/${idea.id}/decision?sellerId=${sellerId}`, { decision, owner, budget, dueDate: dueDate || (decision === "STOP" ? today() : "") });
      onSaved();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Could not save the decision."); }
    setBusy(false);
  }

  return (
    <section className="card">
      <h3>{idea.title} · score {idea.score} of 5</h3>
      {idea.detail ? <p>{idea.detail}</p> : null}
      <p><strong>{idea.decision ? `${DECIDED[idea.decision]} (decided ${idea.decidedOn})` : "No decision yet"}</strong> · owner {idea.owner} · budget {rs(idea.budget)}{idea.open ? ` · decide by ${idea.dueDate}` : ""}{idea.due ? " · due now" : ""}</p>
      {idea.unit ? <p>{idea.unit.breakEvenUnits === null ? `Each unit earns ${rs(idea.unit.perUnit)}. No break-even can be worked out.` : `Each unit earns ${rs(idea.unit.perUnit)}. Sell ${idea.unit.breakEvenUnits} units to get the money back${idea.unit.paybackMonths === null ? "" : `, about ${idea.unit.paybackMonths} months`}.`}</p> : null}
      {!open ? <button type="button" onClick={() => setOpen(true)}>{idea.open ? "Decide" : "Decide again"}</button> : (
        <>
          <Field label="Owner" value={owner} onChange={setOwner} />
          <Field label="Budget (₹)" type="number" min="0" value={budget} onChange={setBudget} />
          <Field label="Next review date (needed for Scale or Change)" type="date" min={today()} value={dueDate} onChange={setDueDate} />
          <button type="button" disabled={busy} onClick={() => decide("SCALE")}>Scale</button>{" "}
          <button type="button" disabled={busy} onClick={() => decide("CHANGE")}>Change</button>{" "}
          <button type="button" disabled={busy} onClick={() => decide("STOP")}>Stop</button>{" "}
          <button type="button" onClick={() => setOpen(false)}>Close</button>
          {msg ? <p>{msg}</p> : null}
        </>
      )}
    </section>
  );
}
