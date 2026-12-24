import { useEffect, useState } from "react";
import { getJson } from "./api";

/*
  Scorecard (read only). Every number shows its formula, its source and how much data it rests on.
  Nothing here changes anything on Amazon.
*/

type Rate = { rate: number; low: number; high: number; n: number };

type Product = {
  asin: string;
  sku: string | null;
  productName: string | null;
  visits: number;
  units: number;
  salesRate: Rate | null;
  impressions: number;
  clicks: number;
  adOrders: number;
  clickRate: Rate | null;
  adSpend: number;
  adSales: number;
  allSales: number;
  acos: number | null;
  roas: number | null;
  tacos: number | null;
  profitBeforeAds: number | null;
  price: number | null;
  profitBasis: "SETTLED" | "ESTIMATE" | "NO_COST";
  settledUnits: number;
  breakEvenAcos: number | null;
  breakEvenRoas: number | null;
  safeBid: { bid: number; low: number; high: number } | null;
  adLimit: number | null;
  adStage: "SELLING" | "NEW" | null;
  paidPerClick: number | null;
  verdict: "NEEDS_COST" | "LOSES_BEFORE_ADS" | "ADS_LOSING" | "NOT_BUYING" | "TOO_FEW" | "OK";
  nextStep: string;
};

type Scorecard = {
  days: number;
  summary: { yesterday: string; orders: number; sales: number; profit: number; ordersWithoutCost: number; adsLosing: number; needsCost: number; notBuying: number };
  limits: { visits: number; clicks: number; settledUnits: number; profitWindowDays: number };
  formulas: Record<string, { name: string; formula: string }>;
  products: Product[];
};

const VERDICT_TEXT: Record<Product["verdict"], string> = {
  NEEDS_COST: "Cost missing",
  LOSES_BEFORE_ADS: "Loses money",
  ADS_LOSING: "Ads losing money",
  NOT_BUYING: "Visitors not buying",
  TOO_FEW: "Too few to judge",
  OK: "OK"
};

const rupees = (v: number | null) => (v === null ? "—" : `₹${v.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`);
const percent = (v: number | null) => (v === null ? "—" : `${(v * 100).toFixed(2)}%`);
const range = (r: Rate | null) => (r ? `likely ${percent(r.low)} to ${percent(r.high)}` : "");

function rows(p: Product, data: Scorecard) {
  const basis = p.profitBasis === "SETTLED"
    ? `${p.settledUnits} units Amazon has settled (${data.limits.profitWindowDays} days)`
    : p.profitBasis === "ESTIMATE"
      ? `Estimate from saved costs: only ${p.settledUnits} settled units`
      : "Product cost not entered";
  return [
    { label: "Sales rate (visitors who buy)", value: percent(p.salesRate?.rate ?? null), note: range(p.salesRate), from: `Amazon visit report: ${p.units} units from ${p.visits} visits`, id: "F1" },
    { label: "Click rate (ad)", value: percent(p.clickRate?.rate ?? null), note: range(p.clickRate), from: `Amazon Ads: ${p.clicks} clicks from ${p.impressions} views`, id: "F1" },
    { label: "Profit per unit before ads", value: rupees(p.profitBeforeAds), note: p.price === null ? "" : `at a price of ${rupees(p.price)}`, from: basis, id: "F3" },
    { label: "Ad cost vs ad sales (ACoS)", value: percent(p.acos), note: p.roas === null ? "No ad sales" : `ROAS ${p.roas.toFixed(2)}`, from: `Amazon Ads: ${rupees(p.adSpend)} spent, ${rupees(p.adSales)} sales, ${p.adOrders} orders`, id: "F6" },
    { label: "Ad cost vs all sales (TACoS)", value: percent(p.tacos), note: "", from: `${rupees(p.adSpend)} spent, ${rupees(p.allSales)} total sales`, id: "F6" },
    { label: "Break-even ACoS", value: percent(p.breakEvenAcos), note: p.breakEvenRoas === null ? "" : `ROAS must be above ${p.breakEvenRoas}`, from: basis, id: "F5" },
    { label: "Most to spend on ads for one order", value: p.adLimit === null ? "Cost not known" : rupees(p.adLimit), note: p.adStage === "SELLING" ? (p.adLimit === 0 ? "Too little profit to pay for ads: check price and costs" : "Keeps at least your product cost") : p.adStage === "NEW" ? "Not selling yet: up to 20% of price" : "", from: "Your margin rule. Selling means 5 or more orders in 14 days", id: "F3" },
    { label: "Safe bid per click", value: p.safeBid ? rupees(p.safeBid.bid) : "Too few to judge", note: p.safeBid ? `likely ${rupees(p.safeBid.low)} to ${rupees(p.safeBid.high)}; you pay ${rupees(p.paidPerClick)}` : "", from: `${p.adOrders} ad orders from ${p.clicks} clicks (needs ${data.limits.clicks} clicks)`, id: "BID" }
  ];
}

export default function ScorecardPage({ sellerId }: { sellerId: string }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Scorecard | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setData(null);
    setFailed(false);
    getJson<{ data: Scorecard }>(`/api/scorecard/summary?sellerId=${sellerId}&days=${days}`)
      .then((response) => current && setData(response.data))
      .catch(() => current && setFailed(true));
    return () => { current = false; };
  }, [sellerId, days]);

  const s = data?.summary;
  return (
    <div className="page founder-page">
      <div className="page-title g8-pagehead">
        <div>
          <span className="eyebrow">Leafy Dew AI-CGO · Amazon IN</span>
          <h1>Scorecard</h1>
          <p>What each product is doing, how sure we are, and what to do next. Read only: nothing changes on Amazon.</p>
        </div>
      </div>
      <div className="button-row">
        {[14, 30, 60].map((option) => (
          <button key={option} type="button" className={days === option ? "" : "secondary"} onClick={() => setDays(option)}>Last {option} days</button>
        ))}
      </div>
      {failed ? <div className="warning-card"><strong>The scorecard could not be loaded. Try again in a minute.</strong></div> : null}
      {!data && !failed ? <p className="section-note">Loading…</p> : null}
      {data && s ? (
        <>
          <div className="warning-card">
            <strong>Today's summary</strong>
            <p>
              Yesterday ({s.yesterday}): {s.orders} orders, {rupees(s.sales)} sales, {rupees(s.profit)} profit on those orders
              {s.ordersWithoutCost ? ` (${s.ordersWithoutCost} left out: cost missing)` : ""}. Ad spend not tied to an order is not taken off here.
            </p>
            <p>Needs attention: {s.adsLosing} with ads losing money, {s.notBuying} with visitors not buying, {s.needsCost} with cost missing.</p>
          </div>
          {data.products.length === 0 ? <p className="section-note">No visits or ads in this period.</p> : null}
          {data.products.map((p, index) => (
            <section key={p.asin} className="card">
              <h3>{p.productName ?? p.sku ?? p.asin}</h3>
              <p className="section-note">{p.sku ? `${p.sku} · ` : ""}{p.asin}</p>
              <p><strong>{VERDICT_TEXT[p.verdict]}.</strong> {p.nextStep}</p>
              <details open={index < 3}>
              <summary>Show the numbers, formulas and sources</summary>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Measure</th><th>Value</th><th>Based on</th><th>Formula</th></tr></thead>
                  <tbody>
                    {rows(p, data).map((row) => (
                      <tr key={row.label}>
                        <td>{row.label}</td>
                        <td><strong>{row.value}</strong>{row.note ? <><br /><small>{row.note}</small></> : null}</td>
                        <td>{row.from}</td>
                        <td><small>{row.label === "Profit per unit before ads"
                          ? "Amazon payout with taxes adjusted - product cost - packaging (ads not taken off)"
                          : data.formulas[row.id]?.formula}{row.note.startsWith("likely") && row.id === "F1" ? ` Range: ${data.formulas.F2.formula}` : ""}</small></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </details>
            </section>
          ))}
        </>
      ) : null}
    </div>
  );
}
