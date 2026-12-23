import { useEffect, useState } from "react";
import { getJson, postJson } from "./api";

/*
  The only automatic step: lowering ad bids that lose money. It never raises a bid.
  Locked until the two-week trial is over, you have reviewed it, you switch this on and
  "PPC Live Execution" is ON in Safety Control. Turning any one off stops it.
*/

type Change = { id: string; type: string; date: string; label: string; from: number; to: number; evidence: string };
type Auto = {
  locks: { trialFinished: boolean; reviewed: boolean; switchedOn: boolean; ppcLiveOn: boolean }; active: boolean;
  limits: { maxStep: number; minClicks: number; restDays: number; perDay: number };
  preview: Array<{ targetId: string; label: string; from: number; to: number; evidence: string }> | null; previewError: string;
  changes: Change[];
};
const TYPE: Record<string, string> = { CHANGED: "Lowered", UNDONE: "Put back", FAILED: "Amazon did not accept it", SENDING: "Sent, result not confirmed", STOPPED: "Stopped before sending" };

export default function AutoBids({ sellerId }: { sellerId: string }) {
  const [data, setData] = useState<Auto | null>(null);
  const [error, setError] = useState("");
  const [again, setAgain] = useState(0);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let current = true;
    getJson<{ data: Auto }>(`/api/loop/auto?sellerId=${sellerId}${preview ? "&preview=1" : ""}`)
      .then((r) => { if (current) { setData(r.data); setBusy(false); } })
      .catch(() => { if (current) { setError("The automatic step could not be loaded."); setBusy(false); } });
    return () => { current = false; };
  }, [sellerId, again, preview]);

  async function act(path: string, body: Record<string, unknown>) {
    setError("");
    try { await postJson(`/api/loop/${path}?sellerId=${sellerId}`, body); setAgain((n) => n + 1); }
    catch (e) { setError(e instanceof Error ? e.message : "That could not be done."); }
  }

  if (!data) return error ? <div className="warning-card"><strong>{error}</strong></div> : null;
  const { locks, limits } = data;
  const lock = (ok: boolean, text: string) => <li>{ok ? "✓" : "✗"} {text}</li>;
  return (
    <>
      <h2>Automatic bid lowering: {data.active ? "ON" : "OFF"}</h2>
      <p className="section-note">Only lowers bids that lose money, by at most {limits.maxStep * 100}% at a time, with at least {limits.minClicks} clicks behind it, {limits.perDay} a day, and once in {limits.restDays} days for each. It never raises a bid or a budget.</p>
      <section className="card">
        <ul>
          {lock(locks.trialFinished, "Two-week trial finished")}
          {lock(locks.reviewed, "You have reviewed the trial")}
          {lock(locks.switchedOn, "Switched on here")}
          {lock(locks.ppcLiveOn, "PPC Live Execution is ON in Safety Control")}
        </ul>
        {locks.trialFinished && !locks.reviewed ? <button type="button" onClick={() => act("auto", { reviewed: true })}>I have reviewed the trial</button> : null}
        {locks.reviewed && !locks.switchedOn ? <button type="button" onClick={() => { if (window.confirm("Let the app lower ad bids on Amazon by itself, inside these limits?")) void act("auto", { switchedOn: true }); }}>Switch on</button> : null}
        {locks.switchedOn ? <button type="button" onClick={() => act("auto", { switchedOn: false })}>Switch off</button> : null}
        {error ? <p>{error}</p> : null}
      </section>
      <p><button type="button" disabled={busy} onClick={() => { setBusy(true); if (preview) setAgain((n) => n + 1); else setPreview(true); }}>{busy ? "Reading from Amazon…" : "Show what it would change now"}</button></p>
      {data.previewError ? <div className="warning-card"><strong>{data.previewError}</strong></div> : null}
      {data.preview && data.preview.length === 0 ? <p>Nothing to lower under these rules right now.</p> : null}
      {data.preview?.map((c) => (
        <section key={c.targetId} className="card">
          <p><strong>{c.label}</strong></p>
          <p>Bid ₹{c.from} → ₹{c.to}</p>
          <p className="section-note">{c.evidence}</p>
        </section>
      ))}
      {data.changes.length ? <h3>Changes made</h3> : null}
      {data.changes.map((c) => (
        <section key={c.id} className="card">
          <p><strong>{c.date} · {TYPE[c.type] ?? c.type}:</strong> {c.label}</p>
          <p>Bid ₹{c.from} → ₹{c.to}. {c.evidence}</p>
          {c.type === "CHANGED" || c.type === "SENDING" ? <button type="button" onClick={() => act(`auto/${c.id}/undo`, {})}>Put the old bid back</button> : null}
        </section>
      ))}
    </>
  );
}
