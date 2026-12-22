import { useState } from "react";
import { postJson, putJson } from "./api";

// Forms for the things the owner writes down. The server sends what to ask and what it worked out.
export type Field = { key: string; label: string; type: "text" | "number" | "date" | "choice"; options?: string[]; optional?: boolean; max?: number; min?: number };
export type Kind = { key: string; section: string; title: string; help: string; fields: Field[] };
export type Rec = { id: string; kind: string; values: Record<string, string | number>; results: string[]; due: boolean };

export default function RecordSection({ sellerId, kind, records, onSaved }: { sellerId: string; kind: Kind; records: Rec[]; onSaved: () => void }) {
  const [editing, setEditing] = useState<string | null>(null);
  const mine = records.filter((r) => r.kind === kind.key);

  async function remove(id: string) {
    if (!window.confirm("Remove this entry from the list?")) return;
    await postJson(`/api/marketing/records/${id}/remove?sellerId=${sellerId}`, {}).catch(() => window.alert("Could not remove it."));
    onSaved();
  }

  return (
    <>
      <h2>{kind.title} ({mine.length})</h2>
      <p className="section-note">{kind.help}</p>
      {editing === "new" ? <RecordForm sellerId={sellerId} kind={kind} onDone={(saved) => { setEditing(null); if (saved) onSaved(); }} />
        : <p><button type="button" onClick={() => setEditing("new")}>Add</button></p>}
      {mine.map((r) => (editing === r.id ? <RecordForm key={r.id} sellerId={sellerId} kind={kind} record={r} onDone={(saved) => { setEditing(null); if (saved) onSaved(); }} /> : (
        <section key={r.id} className="card">
          <h3>{String(r.values.name ?? r.values.question ?? r.values.brand ?? r.values.month ?? kind.title)}{r.due ? " · check now" : ""}</h3>
          <p className="section-note">{kind.fields.filter((f) => r.values[f.key] !== undefined).map((f) => `${f.label}: ${r.values[f.key]}`).join(" · ")}</p>
          {r.results.map((line) => <p key={line}><strong>{line}</strong></p>)}
          <button type="button" onClick={() => setEditing(r.id)}>Change</button>{" "}
          <button type="button" onClick={() => remove(r.id)}>Remove</button>
        </section>
      )))}
    </>
  );
}

function RecordForm({ sellerId, kind, record, onDone }: { sellerId: string; kind: Kind; record?: Rec; onDone: (saved: boolean) => void }) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(Object.entries(record?.values ?? {}).map(([k, v]) => [k, String(v)])));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save() {
    setBusy(true); setMsg("");
    try {
      const body = { kind: kind.key, values };
      if (record) await putJson(`/api/marketing/records/${record.id}?sellerId=${sellerId}`, body);
      else await postJson(`/api/marketing/records?sellerId=${sellerId}`, body);
      onDone(true);
    } catch (e) { setMsg(e instanceof Error ? e.message : "Could not save."); setBusy(false); }
  }

  const set = (key: string, v: string) => setValues((old) => ({ ...old, [key]: v }));
  return (
    <section className="card">
      {kind.fields.map((f) => (
        <p key={f.key}><label>{f.label}{f.optional ? " (optional)" : ""}<br />
          {f.type === "choice" ? (
            <select value={values[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)}>
              <option value="">Choose</option>
              {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : <input type={f.type} min={f.type === "number" ? f.min ?? 0 : undefined} max={f.max} value={values[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} style={{ width: "100%" }} />}
        </label></p>
      ))}
      <p><button type="button" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</button>{" "}<button type="button" onClick={() => onDone(false)}>Cancel</button></p>
      {msg ? <p>{msg}</p> : null}
    </section>
  );
}
