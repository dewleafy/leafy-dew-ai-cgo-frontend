import "./money.css";
import { useEffect, useRef, useState } from "react";
import { OwnerPicturePanel } from "./OwnerPicturePanel";
import { getJson, postJson, competitorBenchmarkApi } from "./api";

type Ex = { width: number; height: number; whiteBorderPct: number; productFillPct: number; meanBrightness: number; sharpness: number; notes: string[] };
type Ai = { slot: number; type: string; score: number; good: string; change: string; why: string };
type Img = { slot: number; url: string; exact: Ex | null; ai: Ai | null };
type Audit = { sku: string; name: string; aiStatus: string; summary: { missing: string[]; summary: string } | null; images: Img[]; spentTodayUsd: number };
type Plan = { sku: string; name: string; pictures?: number; checked?: boolean };
type CStatus = { state: "NO_RUN" | "WAITING_FOR_APPROVAL" | "NO_DATA" | "READY"; approved: number; competitors: Array<{ asin: string; title: string; rank: number | null; reviews: number | null; price: number | null; pictures: number }> };
type CReport = { gaps: Array<{ gap: string; seenIn: string; why: string }>; weTheyDont: string[]; summary: string };
type Sample = { id: string; status: string; note: string | null; data_url?: string; source_slot: number | null };
type CReply = { status: CStatus; report: CReport | null; aiStatus: string | null };

const TYPE_WORDS: Record<string, string> = { MAIN: "Main picture", LIFESTYLE: "In use at home", INFOGRAPHIC: "Features", CLOSE_UP: "Close-up", SIZE_OR_SCALE: "Size", PACK_OR_SET: "What is in the box", ANGLE: "Another angle", OTHER: "Other" };
const lamp = (s: number) => (s >= 4 ? "good" : s >= 3 ? "mid" : "bad");
const lampText = (s: number) => (s >= 4 ? "Good" : s >= 3 ? "Could be better" : "Fix this");
const INR = 87;
const SAMPLE_CHECKS = ["It is the same product, with nothing cut off", "Colours and material look like the real item", "Everything in the pack is what the buyer gets", "No text, logo or extra object was added"];

function aiMessage(s: string): string {
  if (s === "OK") return "";
  if (s === "DAILY_LIMIT_REACHED") return "Today's ₹100 AI limit is used up. The simple checks below still work. Try again tomorrow.";
  return "The AI part could not run right now, so only the simple checks are shown.";
}

export function ImagesPage({ go, forcedSku, onCompetitors, refreshKey }: { go?: (page: "Competitor Benchmark Tool") => void; forcedSku?: string; onCompetitors?: () => void; refreshKey?: number }) {
  const [comp, setComp] = useState<CReply | null>(null);
  const [cBusy, setCBusy] = useState(false);
  const [cMsg, setCMsg] = useState("");
  // What the person has ticked on a sample before approving it.
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [samples, setSamples] = useState<Sample[]>([]);
  const [sBusy, setSBusy] = useState(false);
  const [sMsg, setSMsg] = useState("");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [sku, setSku] = useState("");
  const [find, setFind] = useState("");
  const [samplesLoaded, setSamplesLoaded] = useState(false);
  const tried = useRef<Set<string>>(new Set());
  const [audit, setAudit] = useState<Audit | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [details, setDetails] = useState(false);

  useEffect(() => {
    if (forcedSku !== undefined) { setSku(forcedSku); return; }
    getJson<{ products: Plan[] }>("/api/image-studio/products").then((r) => { setPlans(r.products); if (r.products[0]) setSku(r.products[0].sku); }).catch(() => setErr("Could not load your products."));
  }, [forcedSku]);
  useEffect(() => {
    if (!sku) return;
    let live = true;
    setLoading(true); setAudit(null); setOpen(null); setErr(""); setComp(null); setCMsg(""); setSamples([]); setSMsg(""); setSamplesLoaded(false);
    getJson<{ samples: Sample[] }>(`/api/image-studio/samples?sku=${encodeURIComponent(sku)}`).then((r) => { if (live) { setSamples(r.samples); setSamplesLoaded(true); } }).catch(() => undefined);
    getJson<{ audit: Audit | null }>(`/api/image-studio/audit?sku=${encodeURIComponent(sku)}`)
      .then((r) => { if (live) setAudit(r.audit); })
      .catch(() => { if (live) setErr("Could not load the saved check."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [sku]);

  useEffect(() => {
    if (!sku) return;
    let live = true;
    getJson<CReply>(`/api/image-studio/competitors?sku=${encodeURIComponent(sku)}`).then((r) => { if (live) setComp(r); }).catch(() => undefined);
    return () => { live = false; };
  }, [sku, refreshKey]);

  async function run() {
    setBusy(true); setErr("");
    try { const r = await postJson<{ audit: Audit }>("/api/image-studio/audit", { sku }); setAudit(r.audit); }
    catch { setErr("The check did not finish. Please try again."); }
    setBusy(false);
  }

  async function makeSample() {
    setSBusy(true); setSMsg("");
    try {
      const r = await postJson<{ sample: Sample | null; message: string }>("/api/image-studio/samples", { sku });
      if (r.sample) setSamples((x) => [r.sample!, ...x]); else setSMsg(r.message);
    } catch { setSMsg("Could not make the sample right now."); }
    setSBusy(false);
  }
  async function decide(id: string, decision: "APPROVED" | "REJECTED") {
    try {
      await postJson(`/api/image-studio/samples/${id}/decision`, { decision });
      setSamples((x) => x.map((s) => (s.id === id ? { ...s, status: decision } : s)));
    } catch { setSMsg("Could not save your decision."); }
  }

  async function compare() {
    setCBusy(true); setCMsg("");
    try {
      const r = await postJson<CReply & { needsOwnCheck?: boolean }>("/api/image-studio/competitors", { sku });
      setComp(r);
      if (r.needsOwnCheck) setCMsg("Press “Check images” for our own pictures first.");
      else if (r.aiStatus === "DAILY_LIMIT_REACHED") setCMsg("Today's ₹100 AI limit is used up. Try again tomorrow.");
      else if (r.aiStatus && r.aiStatus !== "OK") setCMsg("The comparison could not run right now. Please try again.");
    } catch { setCMsg("The comparison did not finish. Please try again."); }
    setCBusy(false);
  }
  async function findCompetitors() {
    setCBusy(true); setCMsg("");
    try {
      await competitorBenchmarkApi.createRun("default", [sku]);
      setCMsg("Competitors found. Open Competitors, tick the ones that really compete with you and approve them. Then this page compares pictures by itself.");
      const r = await getJson<CReply>(`/api/image-studio/competitors?sku=${encodeURIComponent(sku)}`);
      setComp(r);
    } catch { setCMsg("Could not look for competitors right now."); }
    setCBusy(false);
  }

  // In the Listings page everything starts by itself once an article is chosen (saved results are shown, only missing steps run).
  useEffect(() => {
    if (forcedSku === undefined || !sku) return;
    const once = (k: string) => { const key = `${k}:${sku}`; if (tried.current.has(key)) return false; tried.current.add(key); return true; };
    if (!loading && !audit && !busy && once("audit")) { void run(); return; }
    if (comp && comp.status.state === "READY" && !comp.report && audit?.summary && !cBusy && once("compare")) { void compare(); return; }
    if (samplesLoaded && samples.length === 0 && audit && !sBusy && once("sample")) { void makeSample(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forcedSku, sku, loading, audit, busy, comp, cBusy, samplesLoaded, samples.length, sBusy]);

  const shown = plans.filter((p) => !find.trim() || (p.name || p.sku).toLowerCase().includes(find.trim().toLowerCase()) || p.sku === sku);
  const imgs = audit?.images ?? [];
  const fixFirst = imgs.filter((i) => i.ai && i.ai.score <= 2).sort((a, b) => (a.ai!.score - b.ai!.score)).slice(0, 3);
  const cur = imgs.find((i) => i.slot === open) ?? null;
  const spentInr = audit ? Math.round(audit.spentTodayUsd * INR * 10) / 10 : 0;

  const compSection = (
          <section className="card">
            <h3>Compared with better sellers</h3>
            {!comp ? <p>Loading…</p> : comp.status.state === "NO_RUN" ? (
              <>
                <p>{forcedSku !== undefined ? "Waiting for the competitors above to be found." : "No competitors found yet. I can look for them. You then approve which ones are real competitors."}</p>
                {forcedSku === undefined ? <button type="button" onClick={findCompetitors} disabled={cBusy}>{cBusy ? "Looking…" : "Find competitors"}</button> : null}
              </>
            ) : comp.status.state === "WAITING_FOR_APPROVAL" ? (
              <>
                <p>Competitors were found but none is approved yet. Approve the real ones first.</p>
                {go || onCompetitors ? <button type="button" onClick={() => (onCompetitors ? onCompetitors() : go?.("Competitor Benchmark Tool"))}>Open Competitors</button> : null}
              </>
            ) : comp.status.state === "NO_DATA" ? (
              <>
                <p>{comp.status.approved} competitor{comp.status.approved === 1 ? "" : "s"} approved, but their pictures are not loaded yet. Run the comparison step in Competitor Benchmark.</p>
                {go || onCompetitors ? <button type="button" onClick={() => (onCompetitors ? onCompetitors() : go?.("Competitor Benchmark Tool"))}>Open Competitors</button> : null}
              </>
            ) : (
              <>
                <p>Comparing with your {comp.status.competitors.length} best-ranked approved competitor{comp.status.competitors.length === 1 ? "" : "s"}:</p>
                <ul>{comp.status.competitors.map((c) => <li key={c.asin}>{c.title}{c.rank ? ` · rank ${c.rank.toLocaleString("en-IN")}` : ""}{c.reviews ? ` · ${c.reviews.toLocaleString("en-IN")} reviews` : ""}{c.price ? ` · ₹${c.price}` : ""}</li>)}</ul>
                <button type="button" onClick={compare} disabled={cBusy}>{cBusy ? "Comparing… (about 1 minute)" : comp.report ? "Compare again" : "Compare pictures"}</button>
              </>
            )}
            {cMsg ? <p>{cMsg}</p> : null}
            {comp?.report ? (
              <>
                <p><strong>{comp.report.summary}</strong></p>
                {comp.report.gaps.length > 0 ? (
                  <ol className="img-gaps">{comp.report.gaps.map((g) => <li key={g.gap}><strong>{g.gap}</strong> <span className="img-small">({g.seenIn})</span><br />Why buyers care: {g.why}</li>)}</ol>
                ) : null}
                {comp.report.weTheyDont.length > 0 ? <p><strong>What you show that they don't:</strong> {comp.report.weTheyDont.join("; ")}</p> : null}
              </>
            ) : null}
          </section>
  );

  return (
    <div className="page">
      {forcedSku === undefined ? (
      <header className="page-header">
        <h2>Images</h2>
        <p>See what is good and what to change in each picture of a product. Nothing here changes Amazon.</p>
      </header>) : null}
      <section className="card">
        {forcedSku === undefined ? <p><input type="search" placeholder="Search your products, for example pyramid" value={find} onChange={(e) => setFind(e.target.value)} className="img-search" /></p> : null}
        {forcedSku === undefined ? <label className="img-pick">Product ({shown.length} of {plans.length}){" "}
          <select value={sku} onChange={(e) => setSku(e.target.value)}>
            {shown.map((p) => <option key={p.sku} value={p.sku}>{p.checked ? "✓ " : ""}{(p.name || p.sku).slice(0, 70)}</option>)}
          </select>
        </label> : null}{" "}
        <button type="button" onClick={run} disabled={busy || !sku}>{busy ? "Checking… (about 1 minute)" : audit ? "Check again" : "Check images"}</button>
        {err ? <p className="img-err">{err}</p> : null}
      </section>
      <OwnerPicturePanel sku={sku} />

      {loading ? <p>Loading…</p> : !audit ? (sku ? <section className="card"><p>No check yet for this product. Press “Check images”.</p></section> : null) : (
        <>
          {aiMessage(audit.aiStatus) ? <section className="card"><p>{aiMessage(audit.aiStatus)}</p></section> : null}
          {audit.summary ? (
            <section className="card">
              <h3>The short answer</h3>
              <p>{audit.summary.summary}</p>
              {fixFirst.length > 0 ? <p><strong>Fix first:</strong> {fixFirst.map((i) => `picture ${i.slot}`).join(", ")}</p> : null}
              {audit.summary.missing.length > 0 ? (
                <>
                  <p><strong>Pictures you are missing:</strong></p>
                  <ul>{audit.summary.missing.map((m) => <li key={m}>{m}</li>)}</ul>
                </>
              ) : null}
            </section>
          ) : null}

          <section className="card">
            <h3>Your {imgs.length} pictures <small>(tap one)</small></h3>
            <div className="img-strip">
              {imgs.map((i) => (
                <button type="button" key={i.slot} className={`img-thumb ${open === i.slot ? "sel" : ""}`} onClick={() => setOpen(open === i.slot ? null : i.slot)}>
                  <img src={i.url} alt={`Picture ${i.slot}`} loading="lazy" />
                  <span className={`img-badge ${i.ai ? lamp(i.ai.score) : "none"}`}>{i.ai ? `${i.ai.score}/5` : "–"}</span>
                  <span className="img-slot">{i.slot}</span>
                </button>
              ))}
            </div>
            {cur ? (
              <div className="img-card">
                <img src={cur.url} alt={`Picture ${cur.slot}`} />
                <div>
                  <h4>Picture {cur.slot}{cur.ai ? ` · ${TYPE_WORDS[cur.ai.type] ?? "Other"}` : ""}</h4>
                  {cur.ai ? (
                    <>
                      <p><span className={`img-badge ${lamp(cur.ai.score)}`}>{lampText(cur.ai.score)}</span></p>
                      <p><strong>Good:</strong> {cur.ai.good}</p>
                      <p><strong>Change:</strong> {cur.ai.change}</p>
                      <p><strong>Why buyers care:</strong> {cur.ai.why}</p>
                    </>
                  ) : <p>The AI opinion is not available for this picture.</p>}
                  {cur.exact && cur.exact.notes.length > 0 ? <ul className="img-notes">{cur.exact.notes.map((n) => <li key={n}>{n}</li>)}</ul> : <p className="img-okline">Size and sharpness look fine.</p>}
                  <button type="button" className="img-link" onClick={() => setDetails(!details)}>{details ? "Hide details" : "Details"}</button>
                  {details && cur.exact ? <p className="img-small">{cur.exact.width}×{cur.exact.height} px · white edge {cur.exact.whiteBorderPct}% · product fills {cur.exact.productFillPct}% · brightness {cur.exact.meanBrightness} · sharpness {cur.exact.sharpness}</p> : null}
                </div>
              </div>
            ) : null}
          </section>
          {compSection}
          <section className="card">
            <h3>Sample main picture</h3>
            <p>A clean main picture made only from your own product photo: the product, cut to its edges, centred on pure white. Nothing is drawn or changed. It is only a sample, and nothing goes to Amazon.</p>
            <button type="button" onClick={makeSample} disabled={sBusy}>{sBusy ? "Making…" : samples.length ? "Make another sample" : "Make sample"}</button>
            {sMsg ? <p>{sMsg}</p> : null}
            {samples.slice(0, 2).map((x) => (
              <div className="img-card" key={x.id}>
                {x.data_url ? <img src={x.data_url} alt="Sample main picture" /> : null}
                <div>
                  <h4>Sample{x.source_slot ? ` (from picture ${x.source_slot})` : ""}</h4>
                  <p>{x.note}</p>
                  <p><span className={`img-badge ${x.status === "APPROVED" ? "good" : x.status === "REJECTED" ? "bad" : "mid"}`}>{x.status === "APPROVED" ? "You approved this" : x.status === "REJECTED" ? "You rejected this" : "Waiting for your decision"}</span></p>
                  {x.status === "PENDING" ? (
                    <>
                      <p className="img-small">Look at the sample and tick each one before approving:</p>
                      {SAMPLE_CHECKS.map((check, n) => (
                        <p key={check}><label><input type="checkbox" checked={!!ticks[`${x.id}-${n}`]} onChange={(e) => setTicks({ ...ticks, [`${x.id}-${n}`]: e.target.checked })} /> {check}</label></p>
                      ))}
                      <p><button type="button" disabled={!SAMPLE_CHECKS.every((_, n) => ticks[`${x.id}-${n}`])} onClick={() => decide(x.id, "APPROVED")}>Approve</button>{" "}<button type="button" onClick={() => decide(x.id, "REJECTED")}>Reject</button></p>
                    </>
                  ) : null}
                  {x.data_url ? <p><a href={x.data_url} download={`sample-main-${x.id.slice(0, 6)}.jpg`}>Download this sample</a></p> : null}
                  {x.status === "APPROVED" ? <p className="img-small">Approved is only a note for now. To use it, download it and upload it in Seller Central yourself. Live upload stays OFF.</p> : null}
                </div>
              </div>
            ))}
          </section>
          <p className="img-small">AI spent today on images: about ₹{spentInr} of ₹100.</p>
        </>
      )}
    </div>
  );
}
