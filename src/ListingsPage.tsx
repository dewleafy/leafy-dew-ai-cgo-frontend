import "./money.css";
import { useEffect, useState, type ReactNode } from "react";
import { getJson } from "./api";
import { ImagesPage } from "./ImagesPage";
import { PriceApprovalPanel } from "./PriceApprovalPanel";
import SearchWords from "./SearchWords";

type Product = { sku: string; name: string; pictures: number; checked: boolean };
type Health = { completeness: number | null; errors: number | null; pictures: number | null; stock: number | null; price: number | null; inRecovery: boolean };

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

export function ListingsPage({ renderCompetitors, renderDrafts }: { renderCompetitors: (sku: string, onRunChanged: () => void) => ReactNode; renderDrafts: (sku: string) => ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [sku, setSku] = useState("");
  const [find, setFind] = useState("");
  const [health, setHealth] = useState<Health | null>(null);
  const [compVersion, setCompVersion] = useState(0);

  useEffect(() => {
    getJson<{ products: Product[] }>("/api/image-studio/products").then((r) => { setProducts(r.products); }).catch(() => undefined);
  }, []);
  useEffect(() => {
    setHealth(null);
    if (!sku) return;
    let live = true;
    getJson<{ health: Health }>(`/api/image-studio/health?sku=${encodeURIComponent(sku)}`).then((r) => { if (live) setHealth(r.health); }).catch(() => undefined);
    return () => { live = false; };
  }, [sku]);

  const shown = products.filter((p) => !find.trim() || p.name.toLowerCase().includes(find.trim().toLowerCase()) || p.sku === sku);
  const list = health ? fixes(health) : [];

  return (
    <div className="page">
      <header className="page-header">
        <h2>Listings</h2>
        <p>Everything about one product's listing in one place: health, competitors, pictures and text. Pictures and text are only sent to Amazon when you approve them; price changes need your approval too.</p>
      </header>
      {sku ? <PriceApprovalPanel sku={sku} /> : null}
      <section className="card">
        <div className="listing-pick">
          <label className="img-pick">Article ({shown.length} of {products.length}){" "}
            <select value={sku} onChange={(e) => setSku(e.target.value)}>
              <option value="">Choose an article…</option>
              {shown.map((p) => <option key={p.sku} value={p.sku}>{p.checked ? "✓ " : ""}{p.name.slice(0, 70)}</option>)}
            </select>
          </label>
          <input type="search" className="img-search" placeholder="Search articles, for example pyramid" value={find} onChange={(e) => setFind(e.target.value)} />
        </div>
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
              <div className="chip-row">
                <span className="chip">Stock <b>{health.stock ?? "?"}</b></span>
                <span className="chip">Price <b>{health.price ? `₹${health.price}` : "?"}</b></span>
                <span className="chip">Pictures <b>{health.pictures ?? "?"}</b></span>
                <span className="chip">Listing complete <b>{health.completeness ?? "?"}%</b></span>
              </div>
            </>
          )}
        </section>
      ) : null}

      {sku ? (
        <>
          <section className="card step-card">
            <div className="step-head"><span className="step-num">1</span><div><h3>Competitors</h3><p className="img-small">Who sells the same thing, and how you compare. Reject any that are not a real match.</p></div></div>
            <div key={sku}>{renderCompetitors(sku, () => setCompVersion((v) => v + 1))}</div>
          </section>
          <div className="step-head outside"><span className="step-num">2</span><div><h3>Pictures</h3><p className="img-small">What is good, what to change, and a clean sample main picture.</p></div></div>
          <ImagesPage forcedSku={sku} refreshKey={compVersion} />
          <SearchWords key={sku} sku={sku} />
          <section className="card step-card">
            <div className="step-head"><span className="step-num">3</span><div><h3>Listing draft</h3><p className="img-small">Title, bullets and description written for this article.</p></div></div>
            <div key={sku}>{renderDrafts(sku)}</div>
          </section>
        </>
      ) : <p className="img-small">Choose an article above. Competitors, pictures and text drafts will load by themselves.</p>}
    </div>
  );
}
