import { useEffect, useState } from "react";
import { getJson } from "./api";

/* Orders due today that Amazon has not collected. From 6 pm it gives a ready complaint to paste into Seller Support. */

type Data = { checkedAt: string; afterCheckTime: boolean; complaint: string; due: Array<{ orderId: string; shipBy: string; scheduled: boolean }> };
const SUPPORT = "https://sellercentral.amazon.in/help/center";

export default function PickupCard({ sellerId }: { sellerId: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState(false);
  const [again, setAgain] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let current = true;
    getJson<{ data: Data }>(`/api/loop/pickups?sellerId=${sellerId}`)
      .then((r) => { if (current) { setData(r.data); setError(false); } })
      .catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, [sellerId, again]);

  if (error) return <div className="warning-card"><strong>Today's pickups could not be read from Amazon. Check Manage orders in Seller Central.</strong></div>;
  if (!data) return null;
  const unbooked = data.due.filter((d) => !d.scheduled);
  return (
    <section className={data.due.length && data.afterCheckTime ? "warning-card" : "card"}>
      <p><strong>{data.due.length === 0 ? "Pickups: nothing due today is waiting." : data.afterCheckTime ? `${data.due.length} order(s) due today not picked up` : `${data.due.length} order(s) to be picked up today`}</strong>{" "}
        <button type="button" onClick={() => setAgain((n) => n + 1)}>Check again</button></p>
      {data.due.map((d) => <p key={d.orderId}>{d.orderId} · ship by {d.shipBy} · {d.scheduled ? "pickup booked" : "PICKUP NOT BOOKED: schedule it now"}</p>)}
      {data.afterCheckTime && unbooked.length ? <p>An order with no pickup booked is not Amazon's delay, so it is left out of the complaint.</p> : null}
      {data.complaint ? (
        <>
          <p>Send this today: copy it, open Seller Support, paste and submit.</p>
          <pre style={{ whiteSpace: "pre-wrap" }}>{data.complaint}</pre>
          <p>
            <button type="button" onClick={() => { void navigator.clipboard.writeText(data.complaint).then(() => setCopied(true)); }}>{copied ? "Copied" : "Copy the complaint"}</button>{" "}
            <a href={SUPPORT} target="_blank" rel="noreferrer">Open Seller Support</a>
          </p>
        </>
      ) : null}
    </section>
  );
}
