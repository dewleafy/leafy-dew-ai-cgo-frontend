import { useEffect, useState } from "react";
import { getJson, postJson } from "./api";

/* The one approval list: at most five items, renewed every Sunday at 6 pm. */

type Item = { key: string; mode: "APP" | "YOU"; type: string; title: string; why: string; what: string; button: string; oldText?: string; newText?: string; askPrevious?: boolean; status: "OPEN" | "DONE" | "SKIPPED"; note?: string };
type Week = { nextReview: string; liveListings: boolean; items: Item[]; testsRunning: number; worked: number; failed: number };

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function Card({ item, onAct }: { item: Item; onAct: (action: "approve" | "skip", previous: string) => Promise<void> }) {
  const [previous, setPrevious] = useState("");
  const [busy, setBusy] = useState(false);
  const run = (action: "approve" | "skip") => { setBusy(true); void onAct(action, previous).finally(() => setBusy(false)); };
  return (
    <section className="card">
      <p className="section-note">{item.mode === "APP" ? "The app does it when you approve" : "You do it, then tell the app"}</p>
      <h3>{item.title}</h3>
      <p><strong>Why:</strong> {item.why}</p>
      <p><strong>What to do:</strong> {item.what}</p>
      {item.type === "TITLE" ? <><p><strong>Now:</strong> {item.oldText}</p><p><strong>New:</strong> {item.newText}</p></> : null}
      {item.type === "POSTS" ? <details><summary>Read the posts</summary><pre style={{ whiteSpace: "pre-wrap" }}>{item.newText}</pre></details> : null}
      {item.type === "TITLE" && item.mode === "YOU" ? <p><button type="button" onClick={() => void navigator.clipboard.writeText(item.newText ?? "")}>Copy the new title</button></p> : null}
      {item.askPrevious ? <p><label>What was there before? (needed to put it back)<br /><input value={previous} onChange={(e) => setPrevious(e.target.value)} style={{ width: "100%" }} /></label></p> : null}
      <p>
        <button type="button" disabled={busy || (item.askPrevious && !previous.trim())} onClick={() => run("approve")}>{busy ? "Working…" : item.button}</button>{" "}
        <button type="button" disabled={busy} onClick={() => run("skip")}>Skip this week</button>
      </p>
    </section>
  );
}

export default function WeekList({ sellerId }: { sellerId: string }) {
  const [data, setData] = useState<Week | null>(null);
  const [error, setError] = useState("");
  const [again, setAgain] = useState(0);

  useEffect(() => {
    let current = true;
    getJson<{ data: Week }>(`/api/loop/week?sellerId=${sellerId}`)
      .then((r) => { if (current) setData(r.data); })
      .catch(() => { if (current) setError("This week's list could not be loaded. Try again in a minute."); });
    return () => { current = false; };
  }, [sellerId, again]);

  async function act(key: string, action: "approve" | "skip", previous: string) {
    setError("");
    try { await postJson(`/api/loop/week/act?sellerId=${sellerId}`, { key, action, previous }); }
    catch (e) { setError(e instanceof Error ? e.message : "That did not work. Nothing was changed."); }
    setAgain((n) => n + 1);
  }

  if (!data) return error ? <div className="warning-card"><strong>{error}</strong></div> : <p className="section-note">Loading this week's list… the first one can take a minute.</p>;
  const open = data.items.filter((i) => i.status === "OPEN");
  const done = data.items.filter((i) => i.status !== "OPEN");
  return (
    <>
      <h2>This week: {open.length ? `${open.length} to decide` : "nothing left to decide"}</h2>
      <p className="section-note">Next list: {when(data.nextReview)}. Changes being measured: {data.testsRunning}. Worked: {data.worked}. Did not work: {data.failed}.{data.liveListings ? "" : " Listing Content Live Execution is OFF, so you make listing changes yourself."}</p>
      {error ? <div className="warning-card"><strong>{error}</strong></div> : null}
      {open.map((item) => <Card key={item.key} item={item} onAct={(action, previous) => act(item.key, action, previous)} />)}
      {done.length ? <details><summary>Finished this week ({done.length})</summary>{done.map((i) => <p key={i.key}>{i.status === "DONE" ? "Done" : "Skipped"}: {i.title}. {i.note}</p>)}</details> : null}
    </>
  );
}
