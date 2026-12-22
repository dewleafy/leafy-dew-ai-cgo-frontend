import { useEffect, useState, type ReactNode } from "react";
import { getJson } from "./api";
import LoopPanel, { StartTest } from "./LoopPanel";

/*
  Next Steps (read only). One change per product: the problem, how long to test and what counts as a pass.
  Nothing here changes anything on Amazon.
*/

type Proposal = {
  asin: string;
  sku: string | null;
  productName: string | null;
  kind: string;
  problem: string;
  evidence: string;
  action: string;
  passMark: string;
  needed: { count: number; unit: string } | null;
  days: number | null;
  cost: string;
  gainPerMonth: number | null;
  expectedValue: number | null;
  formulas: string[];
};

type Decisions = {
  days: number;
  stale: boolean;
  lastVisitDay: string | null;
  cancel: { orders: number; cancelled: number; ratePercent: number; level: "OK" | "WATCH" | "AT_RISK"; targetPercent: number; days: number };
  noChange: number;
  proposals: Proposal[];
  assumptions: { lowClickRate: number; lowSalesRate: number; targetSalesRate: number; stockDaysNeeded: number; returnRate: number; minImpressions: number; chanceOfSuccess: number };
  formulas: Record<string, { name: string; formula: string }>;
};

const rupees = (v: number) => `₹${Math.round(v).toLocaleString("en-IN")}`;
// Changes that need a test, shown in full. The rest are short jobs.
const isTest = (p: Proposal) => p.needed !== null;
// Problems that better listing text or pictures can help with.
const HELPED = ["NOT_SEEN", "NOT_CLICKED", "NOT_BOUGHT", "RETURNS"];

export default function NextStepsPage({ sellerId, renderText, renderPictures }: {
  sellerId: string;
  renderText: (sku: string) => ReactNode;
  renderPictures: (sku: string) => ReactNode;
}) {
  const [help, setHelp] = useState("");
  const [started, setStarted] = useState(0);
  const [data, setData] = useState<Decisions | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    getJson<{ data: Decisions }>(`/api/scorecard/decide?sellerId=${sellerId}`)
      .then((response) => current && setData(response.data))
      .catch(() => current && setFailed(true));
    return () => { current = false; };
  }, [sellerId]);

  const card = (p: Proposal) => (
    <section key={`${p.asin}-${p.kind}`} className="card">
      <h3>{p.problem}: {p.productName ?? p.sku ?? p.asin}</h3>
      <p className="section-note">{p.sku ? `${p.sku} · ` : ""}{p.asin}</p>
      <p><strong>Do this:</strong> {p.action}</p>
      <p><strong>Why:</strong> {p.evidence}</p>
      {p.needed ? <p><strong>Test:</strong> {p.needed.count.toLocaleString("en-IN")} {p.needed.unit}{p.days ? `, about ${p.days} days` : ""}</p> : null}
      <p><strong>Pass mark:</strong> {p.passMark}</p>
      <p><strong>Cost:</strong> {p.cost}</p>
      {p.gainPerMonth ? <p><strong>Worth:</strong> {rupees(p.gainPerMonth)} a month if it works; {rupees(p.expectedValue ?? 0)} after allowing for the chance it does not</p> : null}
      {p.sku && HELPED.includes(p.kind) ? (
        <>
          <p>
            <button type="button" onClick={() => setHelp(help === `${p.asin}-${p.kind}-text` ? "" : `${p.asin}-${p.kind}-text`)}>Help with the text</button>{" "}
            <button type="button" onClick={() => setHelp(help === `${p.asin}-${p.kind}-pictures` ? "" : `${p.asin}-${p.kind}-pictures`)}>Help with the pictures</button>
          </p>
          {help === `${p.asin}-${p.kind}-text` ? renderText(p.sku) : null}
          {help === `${p.asin}-${p.kind}-pictures` ? renderPictures(p.sku) : null}
        </>
      ) : null}
      {p.needed ? <StartTest sellerId={sellerId} asin={p.asin} kind={p.kind} onStarted={() => setStarted((n) => n + 1)} /> : null}
      {p.formulas.length && data ? (
        <details>
          <summary>Formulas</summary>
          {p.formulas.map((id) => <p key={id}><small>{data.formulas[id]?.name}: {data.formulas[id]?.formula}</small></p>)}
        </details>
      ) : null}
    </section>
  );

  const tests = data?.proposals.filter(isTest) ?? [];
  const jobs = data?.proposals.filter((p) => !isTest(p)) ?? [];
  const a = data?.assumptions;
  return (
    <div className="page founder-page">
      <div className="page-title g8-pagehead">
        <div>
          <span className="eyebrow">Leafy Dew AI-CGO · Amazon IN</span>
          <h1>Next Steps</h1>
          <p>What to change next, how long to watch it and what counts as a pass. These are suggestions: nothing changes on Amazon.</p>
        </div>
      </div>
      {failed ? <div className="warning-card"><strong>Next steps could not be loaded. Try again in a minute.</strong></div> : null}
      {!data && !failed ? <p className="section-note">Loading…</p> : null}
      {data && a ? (
        <>
          {data.cancel.level === "AT_RISK" ? (
            <div className="warning-card">
              <strong>Fix your account first</strong>
              <p>{data.cancel.cancelled} of {data.cancel.orders} orders in {data.cancel.days} days were cancelled ({data.cancel.ratePercent}%). Amazon allows under {data.cancel.targetPercent}% for cancellations made by the seller; this count includes buyer cancellations, so check the real figure in Seller Central. Late dispatch is not read by this app: check it in Seller Central.</p>
            </div>
          ) : null}
          {data.stale ? (
            <div className="warning-card">
              <strong>Too few to judge</strong>
              <p>The newest visit report is {data.lastVisitDay ?? "missing"}. No proposals until fresh data arrives.</p>
            </div>
          ) : null}
          {tests.length ? <h2>Changes to test ({tests.length}), most money first</h2> : null}
          {tests.map(card)}
          {jobs.length ? (
            <details>
              <summary>Small jobs ({jobs.length}): cost, stock, visibility and returns</summary>
              {jobs.map(card)}
            </details>
          ) : null}
          <LoopPanel sellerId={sellerId} refreshKey={started} />
          <p className="section-note">
            {data.noChange} products: no change now, or too few to judge. Limits used (our starting assumptions, not Amazon rules): click rate under {a.lowClickRate * 100}% after {a.minImpressions} views; sales rate under {a.lowSalesRate * 100}%; test target at least double, and {a.targetSalesRate * 100}% for sales; stock under {a.stockDaysNeeded} days; returns over {a.returnRate * 100}%; chance of success {a.chanceOfSuccess * 100}% until tests have results.
          </p>
        </>
      ) : null}
    </div>
  );
}
