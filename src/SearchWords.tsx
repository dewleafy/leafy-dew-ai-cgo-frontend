import { useEffect, useState } from "react";
import { getJson } from "./api";

/* What shoppers typed for this article (Amazon Brand Analytics), and words the listing lacks. Advice only. */

type Data = {
  state: "NO_REPORT" | "NO_SEARCHES" | "READY"; start?: string; end?: string; detailsRead?: boolean;
  queries?: Array<{ query: string; volume: number; seen: number; clicks: number; bought: number; missing: string[] }>;
  missing?: Array<{ word: string; searches: number; clicks: number }>;
};

export default function SearchWords({ sku }: { sku: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let current = true;
    getJson<{ data: Data }>(`/api/marketing/search-words?sku=${encodeURIComponent(sku)}`)
      .then((r) => { if (current) setData(r.data); })
      .catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, [sku]);

  return (
    <section className="card">
      <h3>What buyers searched</h3>
      {error ? <p>The search words could not be loaded.</p> : !data ? <p>Loading…</p>
        : data.state === "NO_REPORT" ? <p>No search report yet. Open Marketing, then Money and growth, and press “Get from Amazon”.</p>
        : data.state === "NO_SEARCHES" ? <p>Amazon shows no searches for this article from {data.start} to {data.end}.</p>
        : (
          <>
            <p className="img-small">Amazon searches from {data.start} to {data.end}. Use a word only if it is true for this product.</p>
            {data.detailsRead ? null : <p className="img-small">Only the title could be checked: the bullet points for this article have not been read yet.</p>}
            {data.missing?.length ? (
              <>
                <p><strong>Words your listing does not have</strong></p>
                <div className="chip-row">{data.missing.map((m) => <span key={m.word} className="chip">{m.word} <b>{m.searches.toLocaleString("en-IN")}</b></span>)}</div>
                <p className="img-small">The number is how many searches contained the word.</p>
              </>
            ) : <p>Your listing already has all the words buyers used.</p>}
            <details>
              <summary>The searches ({data.queries?.length})</summary>
              {data.queries?.map((q) => <p key={q.query}><strong>{q.query}</strong>: searched {q.volume}, you were seen {q.seen}, clicked {q.clicks}, bought {q.bought}{q.missing.length ? ` · missing: ${q.missing.join(", ")}` : ""}</p>)}
            </details>
          </>
        )}
    </section>
  );
}
