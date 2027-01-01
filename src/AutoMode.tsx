import { useEffect, useState } from "react";
import { getJson, postJson } from "./api";

/* Automatic mode: one switch for everything that is safe to do without asking, and one button to stop it. */

type Entry = { at: string; kind: string; text: string; undo?: string };
type Data = { on: boolean; log: Entry[] };
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const DAY = 86400000;

export default function AutoMode({ sellerId }: { sellerId: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const url = `/api/loop/autopilot?sellerId=${sellerId}`;
  useEffect(() => { getJson<{ data: Data }>(url).then((r) => setData(r.data)).catch(() => setNote("Automatic mode could not be loaded just now.")); }, [url]);

  const send = (path: string, body: Record<string, string | boolean | undefined>) => {
    setBusy(true); setNote("");
    postJson<{ data: Data }>(path, body).then((r) => setData(r.data)).catch((error) => setNote(error instanceof Error ? error.message : "That did not work. Please try again.")).finally(() => setBusy(false));
  };
  const turnOn = () => {
    if (!window.confirm("Turn on automatic mode?\n\nThe app will, by itself:\n- send new titles and bullet points to your live Amazon listings, without you reading them first (one product first, then at most 2 a day)\n- send main pictures you have approved in Images\n- approve planned social posts\n- block wasted searches, pause ads that sell nothing and lower losing bids\n\nStop everything also switches off title writing and automatic social posting.\n\nIt never raises a budget or bid, starts an ad or changes a price. Writing new titles uses paid AI.")) return;
    send(url, { switchedOn: true });
  };

  if (!data) return note ? <p>{note}</p> : null;
  const today = data.log.filter((e) => Date.now() - Date.parse(e.at) < DAY && e.kind !== "ON" && e.kind !== "OFF");
  return (
    <section className="card">
      <h3>Automatic mode: {data.on ? "ON" : "OFF"}</h3>
      <p className="section-note">{data.on ? "The app does the safe items by itself. Starting an ad and raising spend still wait for you." : "Weekly items wait for your approval. Automatic ad care has its own switch below."}</p>
      <p>
        {data.on ? null : <button type="button" disabled={busy} onClick={turnOn}>Turn on automatic mode</button>}{" "}
        <button type="button" disabled={busy} onClick={() => send(url, { switchedOn: false })}>Stop everything</button>
      </p>
      {note ? <p>{note}</p> : null}
      <p className="section-note">In the last 24 hours: {today.filter((e) => e.kind !== "FAILED").length} done, {today.filter((e) => e.kind === "FAILED").length} failed.</p>
      {data.log.length ? (
        <details>
          <summary>What it did</summary>
          <ul>
            {data.log.map((e) => (
              <li key={`${e.at}${e.text}`}>{when(e.at)}: {e.kind === "FAILED" ? "Failed. " : ""}{e.text}{" "}
                {e.undo ? <button type="button" disabled={busy} onClick={() => { if (window.confirm("Put the old title back on Amazon?")) send(`/api/loop/autopilot/undo?sellerId=${sellerId}`, { key: e.undo }); }}>Undo</button> : null}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
