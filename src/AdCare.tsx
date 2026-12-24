import { useEffect, useState } from "react";
import { getJson, postJson } from "./api";

/* Automatic ad care: one switch. It only reduces ad spend, and every change can be undone. */

type Change = { id: string; status: string; date: string; label: string; evidence: string; problem: string; followUp?: string };
type Planned = { key: string; label: string; evidence: string };
type Data = { on: boolean; perDay: number; preview: Planned[] | null; problem: string; changes: Change[] };
const STATUS: Record<string, string> = { CHANGED: "done", UNDONE: "undone", FAILED: "Amazon refused", SENDING: "not confirmed, check the Ads console", STOPPED: "stopped, switch was off" };

export default function AdCare({ sellerId }: { sellerId: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [preview, setPreview] = useState<Planned[] | null>(null);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const url = `/api/loop/adcare?sellerId=${sellerId}`;

  const load = () => getJson<{ data: Data }>(url).then((r) => setData(r.data)).catch(() => setNote("Automatic ad care could not be loaded just now."));
  useEffect(() => { void load(); }, [url]); // eslint-disable-line react-hooks/exhaustive-deps

  async function act(name: string, work: () => Promise<unknown>) {
    setBusy(name); setNote("");
    try { await work(); await load(); }
    catch (error) { setNote(error instanceof Error ? error.message : "That did not work. Please try again."); }
    finally { setBusy(""); }
  }
  const look = () => act("look", async () => {
    const r = await getJson<{ data: Data }>(`${url}&preview=1`);
    setPreview(r.data.preview ?? []);
    if (r.data.problem) setNote(r.data.problem);
  });
  const turn = (on: boolean) => {
    if (on && !window.confirm(`Turn on automatic ad care?\n\nFrom now on the app will, by itself, block wasted searches, pause ads that sell nothing and lower losing bids. At most ${data?.perDay} changes a day. It never raises spend. This also switches "Ad changes" on.`)) return;
    void act("turn", () => postJson(url, { switchedOn: on }));
  };

  if (!data) return note ? <p>{note}</p> : null;
  return (
    <section className="card">
      <h3>Automatic ad care: {data.on ? "ON" : "OFF"}</h3>
      <p>Blocks searches that only cost money, pauses ads that sell nothing and lowers losing bids, by itself. At most {data.perDay} changes a day. It never raises spend.</p>
      <p>
        <button type="button" disabled={Boolean(busy)} onClick={() => turn(!data.on)}>{data.on ? "Turn OFF" : "Turn ON"}</button>{" "}
        <button type="button" disabled={Boolean(busy)} onClick={() => void look()}>{busy === "look" ? "Checking Amazon…" : "Show what it would change now"}</button>
      </p>
      {note ? <p>{note}</p> : null}
      {preview ? (preview.length === 0 ? <p>Nothing needs changing right now.</p> : (
        <>
          <p><strong>{preview.length} change(s) waiting, biggest spend first:</strong></p>
          <ul className="content-list">{preview.slice(0, 15).map((c) => <li key={c.key}>{c.label} <small>({c.evidence})</small></li>)}</ul>
        </>
      )) : null}
      {data.changes.length ? (
        <>
          <h4>What it has done</h4>
          <ul className="content-list">
            {data.changes.map((c) => (
              <li key={c.id}>{c.date} · {c.label} · {STATUS[c.status] ?? c.status.toLowerCase()} <small>({c.evidence})</small>{c.followUp ? <small> {c.followUp}</small> : null}{" "}
                {c.status === "CHANGED" ? <button type="button" disabled={Boolean(busy)} onClick={() => void act("undo", () => postJson(`/api/loop/adcare/${c.id}/undo?sellerId=${sellerId}`, {}))}>Undo</button> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
