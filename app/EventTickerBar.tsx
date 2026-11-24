import { SALES_OPEN } from "@/lib/tickets";
import TickerStatus from "./TickerStatus";

export default function EventTickerBar() {
  return (
    <div className="flex items-center gap-4 py-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/gallery/v4/xmas-thumb.jpg"
        alt=""
        aria-hidden
        className="w-7 h-7 object-cover shrink-0"
      />
      {/* Two equal-width columns: both blocks start on the same line and
          take the same width, text left-aligned in each. */}
      <div className="flex-1 grid grid-cols-2 gap-4 items-start text-[9px] font-semibold uppercase leading-[1.2]">
        <div>
          <p>Next Event:</p>
          <p>Christmas Party</p>
          <p>04.12.2026</p>
          <p>Molly Malone +</p>
          <p>Live Time Bar</p>
        </div>
        <div>
          <TickerStatus initialOpen={SALES_OPEN} />
        </div>
      </div>
    </div>
  );
}
