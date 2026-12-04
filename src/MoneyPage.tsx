import { useEffect, useState } from "react";
import "./money.css";
import { getJson } from "./api";
import { useBrand, BRANDS, type Brand } from "./brand";

/*
  Money tab (slice 2, read only).
  Real profit from Amazon's settlement lines and the product + packaging cost the owner entered.
  Nothing here changes anything on Amazon.
*/


type ProductRow = {
  sku: string;
  productName: string | null;
  brand: string;
  orders: number;
  unitsSold: number;
  unitsReturned: number;
  revenue: number;
  amazonFees: number;
  productAndPackagingCost: number | null;
  profitBeforeAds: number | null;
  adSpend?: number | null;
  profitPerUnit: number | null;
  marginPercent: number | null;
  status: "PROFIT" | "LOSS" | "NEEDS_COST_DATA";
};

type Split = {
  productCost: number;
  packagingCost: number;
  amazonFees: number;
  shipping: number;
  returnsAndOther: number;
  profitBeforeAds: number;
  adSpend: number;
  profitAfterAds: number;
};

export type MoneyResponse = {
  ok: boolean;
  window: { startDate: string; endDate: string };
  availableData: { earliest: string | null; latest: string | null; isStale: boolean };
  brand: Brand;
  totals: {
    orders: number;
    unitsSold: number;
    unitsReturned: number;
    revenue: number;
    amazonFees: number;
    productAndPackagingCost: number;
    profitBeforeAds: number;
    adSpend: number;
    profitAfterAds: number;
    cashMovement: number;
    productsNeedingCost: number;
    revenueWithoutCost: number;
  };
  accountLevel?: { total: number; items: Array<{ label: string; amount: number }> };
  perRs100: Split | null;
  products: ProductRow[];
  caveats: string[];
};


const rupee = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const rupee2 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

function fmt(value: number | null | undefined, digits: 0 | 2 = 0): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return (digits === 2 ? rupee2 : rupee).format(value);
}

function niceDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function tone(value: number): string {
  return value < 0 ? "mn-neg" : "mn-pos";
}

export function MoneyPage() {
  const [brand, setBrand] = useBrand();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [data, setData] = useState<MoneyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ sellerId: "default", brand });
    if (start && end) {
      params.set("startDate", start);
      params.set("endDate", end);
    }
    getJson<MoneyResponse>(`/api/money/summary?${params.toString()}`)
      .then((result) => { if (!cancelled) setData(result); })
      .catch((e: unknown) => { if (!cancelled) setError(e instanceof Error ? e.message : "Could not load Money."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [brand, start, end]);

  const t = data?.totals;
  const split = data?.perRs100;

  const segments = split
    ? [
        { key: "product", label: "Product cost", value: split.productCost, cls: "mn-s1" },
        { key: "pack", label: "Packaging", value: split.packagingCost, cls: "mn-s2" },
        { key: "fees", label: "Amazon fees", value: split.amazonFees, cls: "mn-s3" },
        { key: "ship", label: "Shipping", value: split.shipping, cls: "mn-s4" },
        { key: "other", label: "Returns & other", value: split.returnsAndOther, cls: "mn-s5" },
        { key: "ads", label: "Ads", value: split.adSpend, cls: "mn-s6" },
        { key: "profit", label: "Profit left", value: Math.max(split.profitAfterAds, 0), cls: "mn-s7" }
      ].filter((s) => s.value > 0.05)
    : [];
  const segTotal = segments.reduce((a, s) => a + s.value, 0) || 1;

  return (
    <div className="mn">
      {data?.availableData.isStale ? (
        <div className="mn-banner mn-banner-warn">
          <strong>Showing your latest Amazon settlement data.</strong> The newest line is from {niceDate(data.availableData.latest)}. Newer settlements have not reached the app yet, so nothing after that date is included.
        </div>
      ) : (
        <div className="mn-banner">
          <strong>Real money, from Amazon's own settlement.</strong> Profit uses the product and packaging cost you entered. Read only: nothing here changes anything on Amazon.
        </div>
      )}

      <div className="mn-bar">
        <div className="mn-seg" role="group" aria-label="Brand">
          {BRANDS.map((b) => (
            <button key={b.id} type="button" className={brand === b.id ? "on" : ""} onClick={() => setBrand(b.id)}>{b.label}</button>
          ))}
        </div>
        <div className="mn-dates">
          <label>From <input type="date" value={start || data?.window.startDate || ""} onChange={(e) => { setStart(e.target.value); if (!end && data) setEnd(data.window.endDate); }} /></label>
          <label>To <input type="date" value={end || data?.window.endDate || ""} onChange={(e) => { setEnd(e.target.value); if (!start && data) setStart(data.window.startDate); }} /></label>
          {start || end ? <button type="button" className="mn-link" onClick={() => { setStart(""); setEnd(""); }}>Latest 30 days of data</button> : null}
        </div>
        {data ? <span className="mn-range">{niceDate(data.window.startDate)} to {niceDate(data.window.endDate)} · {t?.orders ?? 0} orders · {t?.unitsSold ?? 0} units</span> : null}
      </div>

      {error ? <div className="mn-banner mn-banner-err">{error}</div> : null}
      {loading && !data ? <div className="mn-card mn-empty">Loading…</div> : null}

      {data && t ? (
        <>
          <div className="mn-kpis">
            <div className="mn-kpi"><span>Sales</span><strong>{fmt(t.revenue)}</strong><em>after discounts and refunds, before GST</em></div>
            <div className="mn-kpi"><span>Amazon fees</span><strong>{fmt(t.amazonFees)}</strong><em>closing, shipping, refunds, GST on fees</em></div>
            <div className="mn-kpi"><span>Product + packaging</span><strong>{fmt(t.productAndPackagingCost)}</strong><em>from the costs you entered</em></div>
            <div className="mn-kpi"><span>Profit before ads</span><strong className={tone(t.profitBeforeAds)}>{fmt(t.profitBeforeAds)}</strong><em>{t.revenue > 0 ? `${((t.profitBeforeAds / t.revenue) * 100).toFixed(1)}% of sales` : "no sales in this window"}</em></div>
            <div className="mn-kpi"><span>Ad spend</span><strong>{fmt(t.adSpend)}</strong><em>{brand === "BOTH" ? "whole account, on the day it was spent" : "ads Amazon tags to this brand's products"}</em></div>
            <div className="mn-kpi mn-kpi-main"><span>Profit after ads</span><strong className={tone(t.profitAfterAds)}>{fmt(t.profitAfterAds)}</strong><em>what is really left</em></div>
          </div>

          {t.productsNeedingCost > 0 ? (
            <div className="mn-banner mn-banner-warn">
              <strong>{t.productsNeedingCost} product{t.productsNeedingCost === 1 ? " has" : "s have"} no product cost yet</strong> ({fmt(t.revenueWithoutCost)} of sales). Their profit is not guessed, so it is left out of the profit numbers below.
            </div>
          ) : null}

          <div className="mn-card">
            <h3>Where each Rs 100 of sales went</h3>
            {split ? (
              <>
                <div className="mn-bar100" role="img" aria-label="Split of each Rs 100 of sales">
                  {segments.map((s) => (
                    <span key={s.key} className={s.cls} style={{ width: `${(s.value / segTotal) * 100}%` }} title={`${s.label}: Rs ${s.value.toFixed(1)}`} />
                  ))}
                </div>
                <ul className="mn-legend">
                  {segments.map((s) => (
                    <li key={s.key}><i className={s.cls} />{s.label}<b>Rs {s.value.toFixed(1)}</b></li>
                  ))}
                </ul>
                {split.profitAfterAds < 0 ? <p className="mn-neg mn-note">After ads this window loses about Rs {Math.abs(split.profitAfterAds).toFixed(1)} on every Rs 100 of sales.</p> : null}
              </>
            ) : (
              <p className="mn-note">This appears once every product that sold has a product cost.</p>
            )}
          </div>

          <div className="mn-card">
            <h3>Each product</h3>
            <div className="mn-scroll">
              <table className="mn-table">
                <thead>
                  <tr><th>Product</th><th>Orders</th><th>Units</th><th>Sales</th><th>Amazon fees</th><th>Cost</th><th>Profit before ads</th><th>Ads</th><th>Per unit</th></tr>
                </thead>
                <tbody>
                  {data.products.length === 0 ? <tr><td colSpan={9} className="mn-empty">No orders in this window.</td></tr> : null}
                  {data.products.map((p) => (
                    <tr key={p.sku}>
                      <td>
                        <div className="mn-name">{p.productName ?? p.sku}</div>
                        <div className="mn-sub">{p.brand} · {p.sku}{p.unitsReturned > 0 ? ` · ${p.unitsReturned} returned` : ""}</div>
                      </td>
                      <td>{p.orders}</td>
                      <td>{p.unitsSold}</td>
                      <td>{fmt(p.revenue)}</td>
                      <td>{fmt(p.amazonFees)}</td>
                      <td>{p.productAndPackagingCost === null ? <span className="mn-pill mn-pill-amber">Needs cost</span> : fmt(p.productAndPackagingCost)}</td>
                      <td className={p.profitBeforeAds === null ? "" : tone(p.profitBeforeAds)}>{p.profitBeforeAds === null ? "—" : fmt(p.profitBeforeAds)}</td>
                      <td>{p.adSpend === null || p.adSpend === undefined ? "—" : fmt(p.adSpend)}</td>
                      <td className={p.profitPerUnit === null ? "" : tone(p.profitPerUnit)}>{p.profitPerUnit === null ? "—" : fmt(p.profitPerUnit, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data.accountLevel && data.accountLevel.items.length > 0 ? (
              <div className="mn-note">
                <strong>Charges that belong to no product: {fmt(data.accountLevel.total)}.</strong> These are already taken off the profit above, but they do not appear in the product rows, so the rows add up to more than the total.
                <ul>{data.accountLevel.items.map((i) => <li key={i.label}>{i.label}: {i.amount < 0 ? `${fmt(Math.abs(i.amount))} credit` : fmt(i.amount)}</li>)}</ul>
              </div>
            ) : null}
            <p className="mn-note">Profit is before ads. The Ads column is what Amazon Ads tags to each product; account ad spend can be a little higher because some ads are not tagged to a product.</p>
          </div>

          <AdsPanel brand={brand} />

          <ReturnsPanel brand={brand} />

          <details className="mn-card mn-details">
            <summary>How these numbers are worked out</summary>
            <ul>{data.caveats.map((c) => <li key={c}>{c}</li>)}</ul>
            <p className="mn-note">Cash that really moved in Amazon's account in this window (includes GST collected, TCS and ad invoices): {fmt(t.cashMovement)}.</p>
          </details>
        </>
      ) : null}
    </div>
  );
}

type ReturnsResponse = {
  ok: boolean;
  days: number;
  totalUnits: number;
  reasons: Array<{ label: string; units: number; percent: number }>;
  products: Array<{ sku: string; name: string; units: number; topReason: string; reasons: Array<{ label: string; units: number }> }>;
};

function ReturnsPanel({ brand }: { brand: Brand }) {
  const [ret, setRet] = useState<ReturnsResponse | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    setRet(null);
    getJson<ReturnsResponse>(`/api/money/returns?sellerId=default&brand=${brand}`)
      .then((r) => { if (!cancelled) setRet(r); })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [brand]);
  if (failed) return null;
  if (!ret) return null;
  return (
    <div className="mn-card">
      <h3>Why products come back</h3>
      {ret.totalUnits === 0 ? <p className="mn-note">No returns in the last {ret.days} days.</p> : (
        <>
          <p className="mn-note">{ret.totalUnits} returned in the last {ret.days} days (Amazon only lets us pull about the last 30 days of return details).</p>
          <ul className="mn-returns">
            {ret.reasons.map((r) => (
              <li key={r.label}><strong>{r.label}</strong>: {r.units} ({r.percent}%)</li>
            ))}
          </ul>
          <div className="mn-scroll">
            <table className="mn-table" style={{ minWidth: 0 }}>
              <thead><tr><th>Product</th><th>Returned</th><th>Main reason</th></tr></thead>
              <tbody>
                {ret.products.map((p) => (
                  <tr key={p.sku}>
                    <td><div className="mn-name">{p.name}</div><div className="mn-sub">{p.sku}</div></td>
                    <td>{p.units}</td>
                    <td>{p.topReason}{p.reasons.length > 1 ? ` (+${p.reasons.length - 1} more)` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

type AdsResponse = {
  ok: boolean;
  days: number;
  latestDay: string | null;
  totals: { spend: number; sales: number; orders: number; clicks: number; acosPercent: number | null; costPerOrder: number | null };
  byDay: Array<{ day: string; cost: number; sales: number; orders: number; clicks: number }>;
  products: Array<{ sku: string; name: string; spend: number; sales: number; orders: number }>;
};

type AdLimitsResponse = {
  rows: Array<{ sku: string; name: string; spend: number; totalOrders: number; selling: boolean; limitPerOrder: number; spendPerOrder: number | null; status: "OVER" | "WATCH" | "OK"; suggestion: string }>;
};

function AdsPanel({ brand }: { brand: Brand }) {
  const [ads, setAds] = useState<AdsResponse | null>(null);
  const [limits, setLimits] = useState<AdLimitsResponse | null>(null);
  useEffect(() => {
    let cancelled = false;
    setLimits(null);
    getJson<AdLimitsResponse>(`/api/money/ad-limits?sellerId=default&brand=${brand}`)
      .then((r) => { if (!cancelled) setLimits(r); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [brand]);
  useEffect(() => {
    let cancelled = false;
    setAds(null);
    getJson<AdsResponse>(`/api/money/ads?sellerId=default&brand=${brand}`)
      .then((r) => { if (!cancelled) setAds(r); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [brand]);
  if (!ads) return null;
  const t = ads.totals;
  return (
    <div className="mn-card">
      <h3>Ads, last {ads.days} days</h3>
      {ads.byDay.length === 0 ? <p className="mn-note">No ad data in this period.</p> : (
        <>
          <p className="mn-note">
            Spent <strong>{fmt(t.spend)}</strong>, ad sales <strong>{fmt(t.sales)}</strong>, {t.orders} order{t.orders === 1 ? "" : "s"} from ads
            {t.acosPercent !== null ? `, ads cost ${t.acosPercent}% of the sales they brought` : ", no sales from ads yet"}
            {t.costPerOrder !== null ? `, ${fmt(t.costPerOrder)} per ad order` : ""}. Amazon credits ad sales for up to 7 days, so the newest days can still rise.
          </p>
          <div className="mn-scroll">
            <table className="mn-table" style={{ minWidth: 0 }}>
              <thead><tr><th>Day</th><th>Spent</th><th>Clicks</th><th>Ad orders</th><th>Ad sales</th></tr></thead>
              <tbody>
                {ads.byDay.map((d) => (
                  <tr key={d.day}><td>{d.day}</td><td>{fmt(d.cost)}</td><td>{d.clicks}</td><td>{d.orders}</td><td>{fmt(d.sales)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          {limits && limits.rows.length > 0 ? (
            <>
              <h3 style={{ marginTop: 16 }}>Is each product within your ad limit?</h3>
              <p className="mn-note">Your rule: Rs 30 of ads per order for a product that sells (5+ orders in 14 days), Rs 60 for the rest. These are suggestions only; nothing is changed on Amazon without your approval.</p>
              <div className="mn-scroll">
                <table className="mn-table" style={{ minWidth: 0 }}>
                  <thead><tr><th>Product</th><th>Ad spend</th><th>Orders (14d)</th><th>Per order</th><th>Limit</th><th>What to do</th></tr></thead>
                  <tbody>
                    {limits.rows.map((r) => (
                      <tr key={r.sku}>
                        <td><div className="mn-name">{r.name}</div><div className="mn-sub">{r.sku}</div></td>
                        <td>{fmt(r.spend)}</td>
                        <td>{r.totalOrders}</td>
                        <td>{r.spendPerOrder === null ? "no orders" : fmt(r.spendPerOrder)}</td>
                        <td>{fmt(r.limitPerOrder)}</td>
                        <td><span className={r.status === "OVER" ? "mn-pill mn-pill-amber" : "mn-pill"}>{r.status === "OVER" ? "Over limit" : r.status === "WATCH" ? "Watch" : "OK"}</span> {r.suggestion}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
          {ads.products.length > 0 ? (
            <>
              <h3 style={{ marginTop: 16 }}>Where the ad money went</h3>
              <div className="mn-scroll">
                <table className="mn-table" style={{ minWidth: 0 }}>
                  <thead><tr><th>Product</th><th>Spent</th><th>Ad orders</th><th>Ad sales</th></tr></thead>
                  <tbody>
                    {ads.products.slice(0, 8).map((p) => (
                      <tr key={p.sku}><td><div className="mn-name">{p.name}</div><div className="mn-sub">{p.sku}</div></td><td>{fmt(p.spend)}</td><td>{p.orders}</td><td>{fmt(p.sales)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
