import { useEffect, useState, type FormEvent } from "react";
import "./money.css";
import { getJson, putJson } from "./api";

type Rules = { adLimitSelling: number; adLimitOther: number; sellingOrders: number };
type RulesReply = { ok: boolean; rules?: Rules; message?: string };

export function RulesCard() {
  const [form, setForm] = useState({ adLimitSelling: "", adLimitOther: "", sellingOrders: "" });
  const [state, setState] = useState<"loading" | "ready" | "saving" | "saved" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let live = true;
    getJson<RulesReply>("/api/money/rules")
      .then((r) => {
        if (!live || !r.rules) return;
        setForm({ adLimitSelling: String(r.rules.adLimitSelling), adLimitOther: String(r.rules.adLimitOther), sellingOrders: String(r.rules.sellingOrders) });
        setState("ready");
      })
      .catch(() => { if (live) { setState("error"); setMessage("Could not load your rules."); } });
    return () => { live = false; };
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    setState("saving");
    setMessage("");
    try {
      const r = await putJson<RulesReply>("/api/money/rules", {
        adLimitSelling: Number(form.adLimitSelling),
        adLimitOther: Number(form.adLimitOther),
        sellingOrders: Number(form.sellingOrders)
      });
      if (!r.ok) throw new Error(r.message);
      setState("saved");
      setMessage("Saved. The ad-limit check now uses these numbers.");
    } catch (e) {
      setState("error");
      setMessage(e instanceof Error && e.message ? e.message : "Could not save. Check the numbers.");
    }
  }

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => { setForm({ ...form, [k]: e.target.value }); setState("ready"); };

  return (
    <section className="card rules-card">
      <h3>Your ad rules</h3>
      <p className="mn-note">How much advertising each order may cost. The Ads view and the pause/lower-bid suggestions use these numbers. Suggestions only; nothing changes on Amazon by itself.</p>
      {state === "loading" ? <p>Loading…</p> : (
        <form onSubmit={save} className="rules-form">
          <label>Orders in 14 days to count as "selling"
            <input type="number" min="1" max="100" step="1" value={form.sellingOrders} onChange={set("sellingOrders")} />
          </label>
          <label>Ad limit per order, selling products (₹)
            <input type="number" min="1" max="1000" value={form.adLimitSelling} onChange={set("adLimitSelling")} />
          </label>
          <label>Ad limit per order, other products (₹)
            <input type="number" min="1" max="1000" value={form.adLimitOther} onChange={set("adLimitOther")} />
          </label>
          <button type="submit" disabled={state === "saving"}>{state === "saving" ? "Saving…" : "Save rules"}</button>
          {message ? <p role="status" className={state === "error" ? "rules-error" : "rules-ok"}>{message}</p> : null}
        </form>
      )}
    </section>
  );
}
