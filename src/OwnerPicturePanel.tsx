// Owner uploads own product pictures: main picture and up to 5 extra pictures.
// Saving here does NOT send anything to Amazon. The "Send extra pictures to Amazon" button
// is the separate step, and the server refuses it while picture changes are switched off.
import { useState } from "react";
import { postJson } from "./api";

type CheckResult = { ok: boolean; problems: string[]; width: number; height: number; whiteBackgroundShare: number | null };
type SaveReply = { ok: boolean; message: string; check?: CheckResult };

const ACCEPTED = ["image/jpeg", "image/png"];
const MAX_BYTES = 5 * 1024 * 1024;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}

export function OwnerPicturePanel({ sku }: { sku: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [problems, setProblems] = useState<string[]>([]);

  async function upload(file: File | undefined, kind: "main" | number) {
    if (!file || !sku) return;
    setMsg("");
    setProblems([]);
    if (!ACCEPTED.includes(file.type)) {
      setProblems(["Please choose a JPG or PNG picture."]);
      return;
    }
    if (file.size > MAX_BYTES) {
      setProblems(["The picture is larger than 5 MB. Please make it smaller."]);
      return;
    }
    setBusy(true);
    try {
      const dataUrl = await readAsDataUrl(file);
      const body = { sku, dataUrl };
      const reply = kind === "main"
        ? await postJson<SaveReply>("/api/product-media/owner-picture/main", body)
        : await postJson<SaveReply>("/api/product-media/owner-picture/extra", { ...body, position: kind });
      setMsg(reply.message);
    } catch (error) {
      const text = error instanceof Error ? error.message : "Could not save the picture.";
      setProblems(text.split(" | "));
    } finally {
      setBusy(false);
    }
  }

  async function sendExtras() {
    if (!sku) return;
    if (!window.confirm("Send the saved extra pictures for this product to Amazon? Amazon checks them first.")) return;
    setBusy(true);
    setMsg("");
    setProblems([]);
    try {
      const reply = await postJson<{ ok: boolean; message: string }>("/api/product-media/owner-picture/send-extra", { sku });
      setMsg(reply.message);
    } catch (error) {
      setProblems([error instanceof Error ? error.message : "Could not send the pictures."]);
    } finally {
      setBusy(false);
    }
  }

  if (!sku) return null;

  return (
    <section className="owner-picture-panel" aria-label="Your own pictures for this product">
      <h3>Your pictures for this product</h3>
      <p className="muted">Upload JPG or PNG. Main picture: white background, at least 1000 px on the longest side. Nothing goes to Amazon until you send it.</p>
      <label>
        Main picture
        <input type="file" accept="image/jpeg,image/png" disabled={busy} onChange={(e) => { void upload(e.target.files?.[0], "main"); e.target.value = ""; }} />
      </label>
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n}>
          Extra picture {n}
          <input type="file" accept="image/jpeg,image/png" disabled={busy} onChange={(e) => { void upload(e.target.files?.[0], n); e.target.value = ""; }} />
        </label>
      ))}
      <button type="button" disabled={busy} onClick={() => void sendExtras()}>Send extra pictures to Amazon</button>
      {busy ? <p className="muted">Working...</p> : null}
      {msg ? <p role="status">{msg}</p> : null}
      {problems.length > 0 ? (
        <ul className="problems">
          {problems.map((p) => <li key={p}>{p}</li>)}
        </ul>
      ) : null}
    </section>
  );
}
