import { useEffect, useState } from "react";
import { getJson, postJson } from "./api";
import AutoBids from "./AutoBids";

/*
  Close the loop. Changes you made, their automatic result, and the two-week record-only trial.
  Nothing here changes anything on Amazon.
*/

type Test = {
  id: string; name: string | null; status: string; result: "WON" | "LOST" | "INCONCLUSIVE" | null; summary: string | null; warning: string | null;
  startDate: string; endDate: string; changed: string; previous: string; passMark: string; visitsSoFar: number; unitsSoFar: number; undone: boolean;
};
type Entry = { id: string; date: string; problem: string; product: string; action: string; evidence: string; agree: boolean | null };
type Loop = { tests: Test[]; trial: { day: number; days: number; finished: boolean; startDate: string; entries: Entry[] } };

const RESULT = { WON: "Worked", LOST: "Did not work", INCONCLUSIVE: "Not proven" };

export default function LoopPanel({ sellerId, refreshKey }: { sellerId: string; refreshKey: number }) {
  const [data, setData] = useState<Loop | null>(null);
  const [error, setError] = useState("");
  const [again, setAgain] = useState(0);

  useEffect(() => {
    let current = true;
    getJson<{ data: Loop }>(`/api/loop?sellerId=${sellerId}`)
      .then((r) => { if (current) { setData(r.data); setError(""); } })
      .catch(() => current && setError("Tests and the trial record could not be loaded."));
    return () => { current = false; };
  }, [sellerId, refreshKey, again]);

  async function act(path: string, body: Record<string, unknown>) {
    try { await postJson(`/api/loop/${path}?sellerId=${sellerId}`, body); setAgain((n) => n + 1); }
    catch { setError("That could not be saved. Try again."); }
  }

  if (!data) return error ? <div className="warning-card"><strong>{error}</strong></div> : null;
  const { tests, trial } = data;
  return (
    <>
      {error ? <div className="warning-card"><strong>{error}</strong></div> : null}
      <h2>Changes you made ({tests.length})</h2>
      {tests.length === 0 ? <p className="section-note">None yet. After you make a suggested change, press “I made this change” on it. The app then checks the result on the due date.</p> : null}
      {tests.map((t) => (
        <section key={t.id} className="card">
          <h3>{t.name}</h3>
          <p><strong>{t.status === "RUNNING" ? `Being tested until ${t.endDate}` : t.status === "CANCELLED" ? "Stopped" : RESULT[t.result ?? "INCONCLUSIVE"]}</strong>{t.summary ? ` — ${t.summary}` : ""}</p>
          {t.warning ? <div className="warning-card"><strong>{t.warning}</strong></div> : null}
          <p><strong>Changed on {t.startDate}:</strong> {t.changed}</p>
          <p><strong>Before:</strong> {t.previous}</p>
          {t.status === "RUNNING" ? <p><strong>So far:</strong> {t.unitsSoFar} units from {t.visitsSoFar} visits. <strong>Pass mark:</strong> {t.passMark}</p> : null}
          {t.status === "RUNNING" ? <button type="button" onClick={() => act(`tests/${t.id}/close`, {})}>Stop this test</button> : null}
          {t.status !== "RUNNING" && !t.undone ? <button type="button" onClick={() => act(`tests/${t.id}/close`, {})}>I have put it back as before</button> : null}
          {t.undone ? <p className="section-note">Put back as before.</p> : null}
        </section>
      ))}

      <h2>Record-only trial: {trial.finished ? "finished" : `day ${trial.day} of ${trial.days}`}</h2>
      <p className="section-note">
        Since {trial.startDate} the app writes down what it would suggest and does nothing. Mark each one. The one automatic step is below. It stays locked until the trial ends and you review it.
      </p>
      <details>
        <summary>What it would have done ({trial.entries.length})</summary>
        {trial.entries.map((e) => (
          <section key={e.id} className="card">
            <p><strong>{e.date} · {e.problem}:</strong> {e.product}</p>
            <p>{e.action}</p>
            <p className="section-note">{e.evidence}</p>
            <button type="button" aria-pressed={e.agree === true} onClick={() => act(`trial/${e.id}/review`, { agree: true })}>{e.agree === true ? "✓ Agreed" : "Agree"}</button>{" "}
            <button type="button" aria-pressed={e.agree === false} onClick={() => act(`trial/${e.id}/review`, { agree: false })}>{e.agree === false ? "✓ Not agreed" : "Do not agree"}</button>
          </section>
        ))}
      </details>

      <AutoBids sellerId={sellerId} />
    </>
  );
}

// "I made this change": asks what changed and what was there before, then starts the test.
export function StartTest({ sellerId, asin, kind, onStarted }: { sellerId: string; asin: string; kind: string; onStarted: () => void }) {
  const [open, setOpen] = useState(false);
  const [changed, setChanged] = useState("");
  const [previous, setPrevious] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function start() {
    setBusy(true); setMsg("");
    try {
      await postJson(`/api/loop/tests?sellerId=${sellerId}`, { asin, kind, changed, previous });
      setOpen(false); setChanged(""); setPrevious(""); setMsg("Test started. See “Changes you made” below.");
      onStarted();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Could not start the test."); }
    setBusy(false);
  }

  return (
    <div>
      {!open ? <p><button type="button" onClick={() => setOpen(true)}>I made this change</button></p> : (
        <>
          <p><label>What did you change?<br /><input value={changed} onChange={(e) => setChanged(e.target.value)} style={{ width: "100%" }} /></label></p>
          <p><label>What was there before? (needed to put it back)<br /><input value={previous} onChange={(e) => setPrevious(e.target.value)} style={{ width: "100%" }} /></label></p>
          <p><button type="button" onClick={start} disabled={busy || !changed.trim() || !previous.trim()}>{busy ? "Saving…" : "Start the test"}</button>{" "}<button type="button" onClick={() => setOpen(false)}>Cancel</button></p>
        </>
      )}
      {msg ? <p>{msg}</p> : null}
    </div>
  );
}
