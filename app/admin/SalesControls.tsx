"use client";

import { useState } from "react";

type Props = {
  masterOn: boolean; // TICKET_SALES_OPEN in Vercel
  presaleClosed: boolean;
  salesClosed: boolean;
  presaleSold: number;
  presaleLimit: number;
  eventName: string;
};

export default function SalesControls(props: Props) {
  const [presaleClosed, setPresaleClosed] = useState(props.presaleClosed);
  const [salesClosed, setSalesClosed] = useState(props.salesClosed);
  const [busy, setBusy] = useState<"presale" | "sales" | null>(null);
  const [error, setError] = useState("");

  const presaleSoldOut = props.presaleSold >= props.presaleLimit;

  async function toggle(what: "presale" | "sales", closed: boolean) {
    const question =
      what === "sales" && closed
        ? "Close ALL online sales? Nobody will be able to buy a ticket on the site until you reopen."
        : what === "presale" && closed
        ? "Close presale? The site switches to Student / Non-student prices right away."
        : null;
    if (question && !window.confirm(question)) return;

    setBusy(what);
    setError("");
    try {
      const res = await fetch("/api/admin/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ what, closed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setPresaleClosed(data.presaleClosed);
      setSalesClosed(data.salesClosed);
    } catch (e: any) {
      setError(e?.message || "Failed");
    } finally {
      setBusy(null);
    }
  }

  const effectiveSalesOpen = props.masterOn && !salesClosed;
  const presaleStatus = !effectiveSalesOpen
    ? "Off (sales closed)"
    : presaleClosed
    ? "Closed by you"
    : presaleSoldOut
    ? "Sold out"
    : "Open";

  const btn =
    "text-sm rounded-sm px-4 py-2 border transition-colors disabled:opacity-50";

  return (
    <section className="border border-line rounded-sm p-5 mb-10">
      <h2 className="font-display text-xl mb-1">Ticket sales</h2>
      <p className="text-xs text-ink/50 mb-5">
        {props.eventName} — changes apply on the site right away. Switches
        reset by themselves when you set up the next event.
      </p>

      {!props.masterOn && (
        <p className="text-sm bg-ink/5 rounded-sm px-3 py-2 mb-5">
          Online sales are switched off in Vercel (TICKET_SALES_OPEN is not
          &quot;true&quot;). Set it to true and redeploy once — then use the
          buttons below.
        </p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="border border-line rounded-sm p-4">
          <p className="text-xs uppercase tracking-wide text-ink/50 mb-1">
            Presale
          </p>
          <p className="text-lg mb-1">{presaleStatus}</p>
          <p className="text-xs text-ink/50 mb-4">
            {props.presaleSold} / {props.presaleLimit} presale tickets sold
          </p>
          {presaleClosed ? (
            <button
              onClick={() => toggle("presale", false)}
              disabled={busy !== null || !props.masterOn}
              className={`${btn} border-line hover:border-[#FF0099] hover:text-[#FF0099]`}
            >
              {busy === "presale" ? "Saving…" : "Reopen presale"}
            </button>
          ) : (
            <button
              onClick={() => toggle("presale", true)}
              disabled={busy !== null || !effectiveSalesOpen || presaleSoldOut}
              className={`${btn} bg-[#FF0099] text-black border-[#141414] hover:bg-black hover:text-white`}
            >
              {busy === "presale" ? "Saving…" : "Close presale"}
            </button>
          )}
        </div>

        <div className="border border-line rounded-sm p-4">
          <p className="text-xs uppercase tracking-wide text-ink/50 mb-1">
            Online sales
          </p>
          <p className="text-lg mb-1">
            {effectiveSalesOpen
              ? "Open"
              : props.masterOn
              ? "Closed by you"
              : "Off in Vercel"}
          </p>
          <p className="text-xs text-ink/50 mb-4">
            {effectiveSalesOpen
              ? "Visitors can buy tickets"
              : "Site says: tickets at the door"}
          </p>
          {salesClosed ? (
            <button
              onClick={() => toggle("sales", false)}
              disabled={busy !== null || !props.masterOn}
              className={`${btn} border-line hover:border-[#FF0099] hover:text-[#FF0099]`}
            >
              {busy === "sales" ? "Saving…" : "Reopen sales"}
            </button>
          ) : (
            <button
              onClick={() => toggle("sales", true)}
              disabled={busy !== null || !props.masterOn}
              className={`${btn} bg-ink text-paper border-ink hover:bg-[#FF0099] hover:text-black hover:border-[#141414]`}
            >
              {busy === "sales" ? "Saving…" : "Close all sales"}
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-red-600 mt-4">{error}</p>}
    </section>
  );
}
