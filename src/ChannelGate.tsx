import { useEffect, useState, type ReactNode } from "react";
import "./channels.css";
import { getJson } from "./api";

const STORAGE_KEY = "ld-channel";

type Morning = { ok: boolean; yesterday: { orders: number; sales: number }; last7: { orders: number; sales: number }; cancel: { level: "OK" | "WATCH" | "AT_RISK"; ratePercent: number } };

function readChannel(): string | null {
  try { return window.sessionStorage.getItem(STORAGE_KEY); } catch { return null; }
}
function writeChannel(value: string | null) {
  try { if (value) window.sessionStorage.setItem(STORAGE_KEY, value); else window.sessionStorage.removeItem(STORAGE_KEY); } catch { /* storage can be unavailable */ }
}

const money = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

const COMING: Array<{ name: string; blurb: string }> = [
  { name: "Flipkart", blurb: "Orders, returns and ads in one place." },
  { name: "Myntra", blurb: "Fashion and home listings." },
  { name: "IndiaMART", blurb: "Business enquiries and leads." },
  { name: "Your website", blurb: "Your own store and its sales." }
];

function ChannelPage({ onOpen }: { onOpen: (channel: string) => void }) {
  const [morning, setMorning] = useState<Morning | null>(null);
  useEffect(() => {
    let alive = true;
    getJson<Morning>("/api/money/morning?sellerId=default").then((r) => { if (alive) setMorning(r); }).catch(() => undefined);
    return () => { alive = false; };
  }, []);

  return (
    <div className="ch-page">
      <header className="ch-head">
        <img src="/ld-logo.png" alt="Leafy Dew" className="ch-logo" onError={(e) => (e.currentTarget.style.display = "none")} />
        <h1>Where do you want to work today?</h1>
        <p>Pick a sales channel. Nothing changes on any channel without your approval.</p>
      </header>

      <div className="ch-grid">
        <button type="button" className="ch-card ch-live" onClick={() => onOpen("amazon")}>
          <span className="ch-pill ch-pill-live">Live</span>
          <span className="ch-name">Amazon.in</span>
          <span className="ch-blurb">Leafy Dew and Ziro Kart</span>
          <span className="ch-stats">
            {morning ? (
              <>
                <span><strong>{morning.yesterday.orders}</strong> order{morning.yesterday.orders === 1 ? "" : "s"} yesterday</span>
                <span><strong>{money(morning.last7.sales)}</strong> in 7 days</span>
                <span className={morning.cancel.level === "OK" ? "ch-ok" : "ch-warn"}>{morning.cancel.level === "OK" ? "Account healthy" : `Account ${morning.cancel.level === "WATCH" ? "to watch" : "at risk"}`}</span>
              </>
            ) : <span>Loading today's numbers…</span>}
          </span>
          <span className="ch-open">Open Amazon →</span>
        </button>

        {COMING.map((c) => (
          <div className="ch-card ch-soon" key={c.name} aria-disabled="true">
            <span className="ch-pill">Coming soon</span>
            <span className="ch-name">{c.name}</span>
            <span className="ch-blurb">{c.blurb}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** After sign-in, shows the channel page. Choosing Amazon opens the app; "All channels" returns here. */
export function ChannelGate({ children }: { children: ReactNode }) {
  const [channel, setChannel] = useState<string | null>(readChannel());
  const open = (value: string) => { writeChannel(value); setChannel(value); };
  const back = () => { writeChannel(null); setChannel(null); };
  // The top bar's Home button asks to go back to the channel page.
  useEffect(() => {
    window.addEventListener("ld:home", back);
    return () => window.removeEventListener("ld:home", back);
  }, []);

  if (!channel) return <ChannelPage onOpen={open} />;
  return (
    <>
      {children}
      <button type="button" className="ch-back" onClick={back}>Home</button>
    </>
  );
}
