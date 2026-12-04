import "./money.css";
import { useEffect, useState } from "react";
import { getJson } from "./api";
import { useBrand, brandLabel } from "./brand";

type Item = { kind: "LISTING" | "SOCIAL"; id: string; title: string; detail: string; waiting: boolean; when: string | null };
type Queue = { ok: boolean; waitingListing: number; waitingSocial: number; approvedUpcomingSocial: number; items: Item[] };

export function ContentPage({ go }: { go: (page: "Listing Drafts" | "Social Media") => void }) {
  const [brand] = useBrand();
  const [d, setD] = useState<Queue | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    let live = true;
    setState("loading");
    getJson<Queue>(`/api/money/content-queue?brand=${brand}`)
      .then((r) => { if (live) { setD(r); setState("ready"); } })
      .catch(() => { if (live) setState("error"); });
    return () => { live = false; };
  }, [brand]);
  const total = d ? d.waitingListing + d.waitingSocial : 0;

  return (
    <div className="page">
      <header className="page-header">
        <h2>Content</h2>
        <p>Listing and social content waiting for your review. Showing: {brandLabel(brand)}. Read only: approve or reject on the pages linked below.</p>
      </header>
      {state === "loading" ? <p>Loading…</p> : state === "error" || !d ? <p>Could not load content right now.</p> : (
        <>
          <section className="card">
            <h3>{total === 0 ? "Nothing is waiting for you" : `${total} item${total === 1 ? "" : "s"} waiting for your review`}</h3>
            <p>{d.waitingListing} listing change{d.waitingListing === 1 ? "" : "s"} · {d.waitingSocial} social post{d.waitingSocial === 1 ? "" : "s"} · {d.approvedUpcomingSocial} approved post{d.approvedUpcomingSocial === 1 ? "" : "s"} coming up</p>
            <p>
              <button type="button" onClick={() => go("Listing Drafts")}>Review listing drafts</button>{" "}
              <button type="button" onClick={() => go("Social Media")}>Review social posts</button>
            </p>
          </section>
          {d.items.length > 0 ? (
            <section className="card">
              <h3>Details</h3>
              <ul className="content-list">
                {d.items.map((i) => (
                  <li key={`${i.kind}-${i.id}`}>
                    <strong>{i.kind === "LISTING" ? "Listing" : "Social"}: {i.title}</strong>
                    <span className={i.waiting ? "content-tag wait" : "content-tag ok"}>{i.waiting ? "Needs your review" : "Approved"}{i.when ? ` · ${i.when}` : ""}</span>
                    <div>{i.detail}</div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
