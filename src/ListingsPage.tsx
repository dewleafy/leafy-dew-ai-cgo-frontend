import "./money.css";
import { useEffect, useState, type ReactNode } from "react";
import { getJson } from "./api";
import { ImagesPage } from "./ImagesPage";

type Product = { sku: string; name: string; pictures: number; checked: boolean };
type Health = { completeness: number | null; errors: number | null; pictures: number | null; stock: number | null; price: number | null; inRecovery: boolean };
type Step = "competitors" | "pictures" | "text";

function fixes(h: Health): Array<{ level: "bad" | "mid" | "good"; text: string }> {
  const out: Array<{ level: "bad" | "mid" | "good"; text: string }> = [];
  if (h.stock !== null && h.stock <= 0) out.push({ level: "bad", text: "Out of stock. Nothing else helps until it is back." });
  else if (h.stock !== null && h.stock < 2) out.push({ level: "bad", text: `Only ${h.stock} in stock. Restock first.` });
  if (h.errors !== null && h.errors > 0) out.push({ level: "bad", text: `${h.errors} listing error${h.errors === 1 ? "" : "s"} reported by Amazon. Fix these first.` });
  if (h.completeness !== null && h.completeness < 80) out.push({ level: "mid", text: `Listing is only ${h.completeness}% complete. Fill the missing fields.` });
  if (h.pictures !== null && h.pictures < 5) out.push({ level: "mid", text: `Only ${h.pictures} pictures. Aim for 7 or more.` });
  if (out.length === 0) out.push({ level: "good", text: "No basic problems found. Work on pictures and text to grow sales." });
  return out;
}

export function ListingsPage({ renderCompetitors, renderDrafts }: { renderCompetitors: () => ReactNode; renderDrafts: (sku: string) => ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [sku, setSku] = useState("");
  const [find, setFind] = useState("");
  const [step, setStep] = useState<Step>("pictures");
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    getJson<{ products: Product[] }>("/api/image-studio/products").then((r) => { setProducts(r.products); if (r.products[0]) setSku(r.products[0].sku); }).catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!sku) return;
    let live = true;
    setHealth(null);
    getJson<{ health: Health }>(`/api/image-studio/health?sku=${encodeURIComponent(sku)}`).then((r) => { if (live) setHealth(r.health); }).catch(() => undefined);
    return () => { live = false; };
  }, [sku]);

  const shown = products.filter((p) => !find.trim() || p.name.toLowerCase().includes(find.trim().toLowerCase()) || p.sku === sku);
  const list = health ? fixes(health) : [];

  return (
    <div className="page">
      <header className="page-header">
        <h2>Listings</h2>
        <p>Everything about one product's listing in one place: health, competitors, pictures and text. Nothing here changes Amazon.</p>
      </header>
      <section className="card">
        <p><input type="search" className="img-search" placeholder="Search your products, for example pyramid" value={find} onChange={(e) => setFind(e.target.value)} /></p>
        <label className="img-pick">Product ({shown.length} of {products.length}){" "}
          <select value={sku} onChange={(e) => setSku(e.target.value)}>
            {shown.map((p) => <option key={p.sku} value={p.sku}>{p.checked ? "✓ " : ""}{p.name.slice(0, 70)}</option>)}
          </select>
        </label>
      </section>

      {sku ? (
        <section className="card">
          <h3>Listing health</h3>
          {!health ? <p>Loading…</p> : (
            <>
              {health.inRecovery ? <p><span className="img-badge mid">In sales recovery</span></p> : null}
              <ul className="health-list">
                {list.map((f) => <li key={f.text}><span className={`img-badge ${f.level}`}>{f.level === "bad" ? "Fix" : f.level === "mid" ? "Improve" : "OK"}</span> {f.text}</li>)}
              </ul>
              <p className="img-small">Stock {health.stock ?? "?"} · price {health.price ? `₹${health.price}` : "?"} · {health.pictures ?? "?"} pictures · listing {health.completeness ?? "?"}% complete</p>
            </>
          )}
        </section>
      ) : null}

      <div className="listing-steps">
        <button type="button" className={step === "competitors" ? "on" : ""} onClick={() => setStep("competitors")}>1. Competitors</button>
        <button type="button" className={step === "pictures" ? "on" : ""} onClick={() => setStep("pictures")}>2. Pictures</button>
        <button type="button" className={step === "text" ? "on" : ""} onClick={() => setStep("text")}>3. Text drafts</button>
      </div>

      {step === "competitors" ? <div>{renderCompetitors()}</div> : null}
      {step === "pictures" && sku ? <ImagesPage forcedSku={sku} onCompetitors={() => setStep("competitors")} /> : null}
      {step === "text" && sku ? <div key={sku}>{renderDrafts(sku)}</div> : null}
    </div>
  );
}
