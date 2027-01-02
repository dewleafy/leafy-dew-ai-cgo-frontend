// Price changes for one product: propose a new price, then approve it or undo a change that was sent.
// Nothing reaches Amazon until you approve. The server re-checks every limit before anything is sent.
import { useEffect, useState } from "react";
import { getJson, postJson } from "./api";

type PriceRow = {
  id: string;
  sku: string;
  title: string;
  state: string;
  approval_status: string;
  payload: { currentPrice: number; proposedPrice: number };
  created_at: string;
};

export function PriceApprovalPanel({ sku }: { sku: string }) {
  const [rows, setRows] = useState<PriceRow[]>([]);
  const [price, setPrice] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [problems, setProblems] = useState<string[]>([]);

  function load() {
    getJson<{ ok: boolean; rows: PriceRow[] }>("/api/price-live/pending")
      .then((r) => setRows(r.rows))
      .catch(() => setRows([]));
  }

  useEffect(load, []);

  async function propose() {
    setMsg("");
    setProblems([]);
    const proposed = Number(price);
    if (!sku) { setProblems(["Choose a product first."]); return; }
    if (!(proposed > 0)) { setProblems(["Type the new price in rupees."]); return; }
    setBusy(true);
    try {
      const reply = await postJson<{ ok: boolean; message?: string; reasons?: string[]; actionId?: string }>("/api/price-live/propose", { sku, proposedPrice: proposed });
      if (reply.ok) {
        setMsg(`Waiting for your approval: ${reply.message ?? ""}`);
        setPrice("");
        load();
      } else {
        setProblems(reply.reasons ?? ["This price change is not allowed."]);
      }
    } catch (error) {
      setProblems([error instanceof Error ? error.message : "Could not propose the price."]);
    } finally {
      setBusy(false);
    }
  }

  async function act(path: "approve" | "undo", id: string) {
    if (!window.confirm(path === "approve" ? "Approve this price change and send it to Amazon?" : "Put the old price back on Amazon?")) return;
    setBusy(true);
    setMsg("");
    setProblems([]);
    try {
      const reply = await postJson<{ ok: boolean; message?: string }>(`/api/price-live/${path}`, { actionId: id });
      setMsg(reply.message ?? "Done.");
      load();
    } catch (error) {
      setProblems([error instanceof Error ? error.message : "Could not complete that step."]);
      load();
    } finally {
      setBusy(false);
    }
  }

  const forThisSku = rows.filter((r) => r.sku === sku);

  return (
    <section className="card price-approval" aria-label="Price changes">
      <h3>Price changes</h3>
      <p className="muted">A new price needs your approval. Limits: profit must stay above the minimum, the change is at most 5%, and only one change a day.</p>
      <div className="price-propose">
        <input type="number" min="1" placeholder="New price in ₹" value={price} onChange={(e) => setPrice(e.target.value)} disabled={busy} />
        <button type="button" onClick={() => void propose()} disabled={busy || !sku}>Propose price</button>
      </div>
      {msg ? <p role="status">{msg}</p> : null}
      {problems.length > 0 ? <ul className="problems">{problems.map((p) => <li key={p}>{p}</li>)}</ul> : null}
      {forThisSku.length === 0 ? <p className="muted">No price changes for this product yet.</p> : (
        <table>
          <thead><tr><th>From</th><th>To</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {forThisSku.map((r) => (
              <tr key={r.id}>
                <td>₹{r.payload?.currentPrice}</td>
                <td>₹{r.payload?.proposedPrice}</td>
                <td>{r.state}</td>
                <td>
                  {r.approval_status === "PENDING" ? <button type="button" disabled={busy} onClick={() => void act("approve", r.id)}>Approve</button> : null}
                  {r.state === "SENT" ? <button type="button" disabled={busy} onClick={() => void act("undo", r.id)}>Undo</button> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
