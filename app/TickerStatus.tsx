"use client";

import { useSalesOpen } from "./useSalesOpen";

// Right-hand block of the mobile ticker bar.
export default function TickerStatus({ initialOpen }: { initialOpen: boolean }) {
  const open = useSalesOpen(initialOpen);
  return open ? (
    <>
      <p>Tickets Available Now</p>
      <p>Limited Capacity</p>
      <p>Get Yours Early</p>
    </>
  ) : (
    <>
      <p>Online Sales Closed</p>
      <p>Tickets Available</p>
      <p>At The Door</p>
    </>
  );
}
