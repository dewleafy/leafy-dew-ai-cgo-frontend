import { useEffect, useState } from "react";
import "./money.css";
import { getJson } from "./api";
import { useBrand } from "./brand";

type Factor = { key: string; label: string; status: "PROBLEM" | "OK" | "UNKNOWN"; note: string };
type Plan = {
  sku: string; name: string; headline: string; factors: Factor[];
  steps: Array<{ order: number; action: string; why: string; watch: string }>;
  checkpoints: Array<{ day: number; look: string; ifNotWorking: string }>;
};
type Reply = { ok: boolean; plans: Plan[]; checked: number };
type Active = {
  mode: string; trialStartedAt: string | null;
  plans: Array<{ id: string; sku: string; name: string | null; status: string; day: number; step_index: number; plan: { headline?: string; steps?: Array<{ action: string }> }; events: Array<{ day: number | null; kind: string; message: string; created_at: string }> }>;
};

export function RecoveryCard() {
  const [brand] = useBrand();
  const [d, setD] = useState<Reply | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [open, setOpen] = useState<string | null>(null);
  const [act, setAct] = useState<Active | null>(null);

  useEffect(() => {
    let live = true;
    setState("loading");
    getJson<Reply>(`/api/money/recovery?brand=${brand}`)
      .then((r) => { if (live) { setD(r); setState("ready"); } })
      .catch(() => { if (live) setState("error"); });
    getJson<Active>("/api/money/recovery/active").then((r) => { if (live) setAct(r); }).catch(() => undefined);
    return () => { live = false; };
  }, [brand]);

  if (state === "loading") return null;
  if (state === "error" || !d) return <section className="card"><h3>Products not selling</h3><p>Could not load right now.</p></section>;
  const running = (act?.plans ?? []).filter((p) => p.status === "ACTIVE");
  const finished = (act?.plans ?? []).filter((p) => p.status !== "ACTIVE").slice(0, 5);
  const trialDay = act?.trialStartedAt ? Math.floor((Date.now() - new Date(act.trialStartedAt).getTime()) / 86400000) + 1 : null;
  const label = (k: string) => (k === "WOULD_DO" ? "Would do" : k === "CHECK" ? "Check" : k === "STEP_CHANGE" ? "Next step" : k === "STARTED" ? "Started" : k);
  const runningBlock = act && (running.length > 0 || finished.length > 0) ? (
    <section className="card" aria-label="Recovery plans running">
      <h3>Recovery plans running ({running.length})</h3>
      <p className="mn-note">Started by the app on its own. {act.mode === "TRIAL" ? `Trial mode${trialDay ? `, day ${Math.min(trialDay, 14)} of 14` : ""}: it only writes down what it would do. Nothing is sent to Amazon.` : "Live."}</p>
      {[...running, ...finished].map((p) => (
        <div key={p.id} className="rec-item">
          <strong>{(p.name ?? p.sku).length > 60 ? `${(p.name ?? p.sku).slice(0, 57)}...` : (p.name ?? p.sku)}</strong>{" "}
          <span className={p.status === "ACTIVE" ? "content-tag wait" : p.status === "SUCCEEDED" ? "content-tag ok" : "content-tag"}>{p.status === "ACTIVE" ? `Day ${p.day}, step ${p.step_index + 1}` : p.status === "SUCCEEDED" ? "Worked" : "Did not work"}</span>
          <ul className="content-list">
            {p.events.slice(-4).map((e, i) => <li key={i}><strong>{label(e.kind)}:</strong> {e.message}</li>)}
          </ul>
        </div>
      ))}
    </section>
  ) : null;

  if (d.plans.length === 0) return <>{runningBlock}<section className="card"><h3>Products not selling</h3><p>No active product is stuck. {d.checked} checked.</p></section></>;

  return (
    <>
    {runningBlock}
    <section className="card" aria-label="Products not selling">
      <h3>Products not selling ({d.plans.length})</h3>
      <p className="mn-note">For each one: what we found, the plan, and when to check. A fall in views or visits over 3 days is caught early. Checks are on day 2 and day 4. Suggestions only; nothing changes on Amazon.</p>
      {d.plans.slice(0, 8).map((p) => {
        const isOpen = open === p.sku;
        return (
          <div key={p.sku} className="rec-item">
            <button type="button" className="rec-head" onClick={() => setOpen(isOpen ? null : p.sku)}>
              <strong>{p.name.length > 60 ? `${p.name.slice(0, 57)}...` : p.name}</strong>
              <span className="content-tag wait">{p.headline}</span>
            </button>
            <div className="rec-first">Step 1: {p.steps[0].action}</div>
            {isOpen ? (
              <div className="rec-body">
                <h4>What we found</h4>
                <ul className="content-list">
                  {p.factors.map((f) => (
                    <li key={f.key}><span className={f.status === "PROBLEM" ? "content-tag wait" : f.status === "OK" ? "content-tag ok" : "content-tag"}>{f.status === "PROBLEM" ? "Problem" : f.status === "OK" ? "OK" : "Unknown"}</span> {f.label}: {f.note}</li>
                  ))}
                </ul>
                <h4>Plan</h4>
                <ol>{p.steps.map((s) => <li key={s.order}><strong>{s.action}</strong> {s.why} Watch: {s.watch}</li>)}</ol>
                <h4>When to check</h4>
                <ul className="content-list">
                  {p.checkpoints.map((c) => <li key={c.day}><strong>Day {c.day}:</strong> {c.look} If not working: {c.ifNotWorking}</li>)}
                </ul>
              </div>
            ) : null}
          </div>
        );
      })}
    </section>
    </>
  );
}
