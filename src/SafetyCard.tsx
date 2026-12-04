import { useEffect, useState } from "react";
import "./money.css";
import { getJson } from "./api";

type Settings = {
  globalMode: string; liveExecutionEnabled: boolean; ppcLiveExecutionEnabled: boolean; listingLiveExecutionEnabled: boolean;
  imageLiveExecutionEnabled: boolean; aPlusLiveExecutionEnabled: boolean; socialLiveExecutionEnabled: boolean;
  aiCallsEnabled: boolean; approvalRequired: boolean; founderApprovalRequired: boolean;
};
type Event = { id: string; eventType: string; actor: string; note: string | null; createdAt: string };

const SWITCHES: Array<[keyof Settings, string]> = [
  ["liveExecutionEnabled", "Any change on Amazon (master switch)"],
  ["ppcLiveExecutionEnabled", "Ad changes"],
  ["listingLiveExecutionEnabled", "Listing changes"],
  ["imageLiveExecutionEnabled", "Image changes"],
  ["aPlusLiveExecutionEnabled", "A+ content changes"],
  ["socialLiveExecutionEnabled", "Social posting"],
  ["aiCallsEnabled", "AI writing calls"]
];

const plain = (t: string) => t.toLowerCase().replace(/_/g, " ");
const day = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function SafetyCard() {
  const [s, setS] = useState<Settings | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    Promise.all([
      getJson<{ settings: Settings }>("/api/safety-control/status?sellerId=default"),
      getJson<{ rows: Event[] }>("/api/safety-control/audit-events?sellerId=default&limit=60")
    ]).then(([a, b]) => { if (live) { setS(a.settings); setEvents((b.rows ?? []).filter((e) => !/SIMULAT|PRACTICE/i.test(e.eventType)).slice(0, 5)); } })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);

  if (failed) return <section className="card"><h3>Safety switches</h3><p>Could not load right now.</p></section>;
  if (!s) return <section className="card"><h3>Safety switches</h3><p>Loading…</p></section>;
  const anyOn = SWITCHES.some(([k]) => k !== "aiCallsEnabled" && s[k] === true);

  return (
    <section className="card">
      <h3>Safety switches</h3>
      <p className="mn-note">{anyOn ? "Some live switches are ON. Check them below." : "Everything that could change Amazon is OFF. The app only suggests; you decide."} Mode: {plain(s.globalMode)}. Approval needed: {s.approvalRequired && s.founderApprovalRequired ? "yes, always" : "check Safety Control"}.</p>
      <ul className="content-list">
        {SWITCHES.map(([k, label]) => (
          <li key={k}>{label}: <span className={s[k] ? "content-tag wait" : "content-tag ok"}>{s[k] ? "ON" : "OFF"}</span></li>
        ))}
      </ul>
      <h4>Recent real changes to these switches</h4>
      {events.length === 0 ? <p>No real changes recorded (practice-mode entries are hidden).</p> : (
        <ul className="content-list">
          {events.map((e) => <li key={e.id}>{day(e.createdAt)} · {plain(e.eventType)} · by {e.actor}{e.note ? ` · ${e.note}` : ""}</li>)}
        </ul>
      )}
      <p className="mn-note">To change a switch, use the Safety Control page.</p>
    </section>
  );
}
