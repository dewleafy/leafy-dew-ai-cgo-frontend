import { useEffect, useState } from "react";
import { getJson, postJson } from "./api";

/* Repeat buyers and buyer searches, read from Amazon Brand Analytics. Reading only. */

type Report<T> = { start: string; end: string; state: "WAITING" | "READY" | "FAILED"; note: string; rows: T[] } | null;
type Data = {
  repeat: Report<{ asin: string; orders: number; buyers: number; repeatPct: number; repeatSales: number }>;
  queries: Report<{ asin: string; query: string; volume: number; seen: number; clicks: number; bought: number }>;
  titles: Record<string, string>;
};

const status = (r: Report<unknown>) => !r ? "Not asked yet." : r.state === "WAITING" ? `Amazon is preparing ${r.start} to ${r.end}. Press Check again in a few minutes. ${r.note}` : r.state === "FAILED" ? r.note : r.rows.length ? `${r.start} to ${r.end}` : `Amazon has no rows for ${r.start} to ${r.end}.`;

export default function AmazonData({ sellerId }: { sellerId: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const path = `/api/marketing/amazon-data?sellerId=${sellerId}`;

  useEffect(() => {
    let current = true;
    getJson<{ data: Data }>(`/api/marketing/amazon-data?sellerId=${sellerId}`)
      .then((r) => { if (current) setData(r.data); })
      .catch(() => { if (current) setError("The Amazon reports could not be loaded."); });
    return () => { current = false; };
  }, [sellerId]);

  async function run(ask: boolean) {
    setBusy(true); setError("");
    try { setData((ask ? await postJson<{ data: Data }>(path, {}) : await getJson<{ data: Data }>(path)).data); }
    catch (e) { setError(e instanceof Error ? e.message : "That could not be done."); }
    setBusy(false);
  }

  const name = (asin: string) => data?.titles[asin] || asin;
  return (
    <>
      <h2>From Amazon: repeat buyers and searches</h2>
      <p>
        <button type="button" disabled={busy} onClick={() => run(true)}>Get from Amazon</button>{" "}
        <button type="button" disabled={busy} onClick={() => run(false)}>{busy ? "Working…" : "Check again"}</button>
      </p>
      {error ? <div className="warning-card"><strong>{error}</strong></div> : null}
      {data ? (
        <>
          <section className="card">
            <p><strong>Repeat buyers</strong></p>
            <p className="section-note">{status(data.repeat)}</p>
            {data.repeat?.rows.map((r) => <p key={r.asin}>{name(r.asin)}: {r.orders} orders, {r.buyers} buyers, {r.repeatPct}% bought again</p>)}
          </section>
          <section className="card">
            <p><strong>Searches where your products appeared</strong></p>
            <p className="section-note">{status(data.queries)}</p>
            {data.queries?.rows.slice(0, 30).map((r) => <p key={r.asin + r.query}><strong>{r.query}</strong> ({name(r.asin)}): searched {r.volume}, you were seen {r.seen}, clicked {r.clicks}, bought {r.bought}</p>)}
          </section>
        </>
      ) : null}
    </>
  );
}
