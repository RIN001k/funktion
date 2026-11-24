"use client";

import { useEffect, useState } from "react";

// Whether online sales are open right now. Starts from what the server
// rendered (TICKET_SALES_OPEN) and then asks the server again, so the
// "Close all sales" button in /admin changes the site text without a
// redeploy.
export function useSalesOpen(initial: boolean) {
  const [open, setOpen] = useState(initial);
  useEffect(() => {
    let off = false;
    fetch("/api/ticket-options", { method: "POST", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((o) => {
        if (!off && o && typeof o.salesOpen === "boolean") setOpen(o.salesOpen);
      })
      .catch(() => {});
    return () => {
      off = true;
    };
  }, []);
  return open;
}
