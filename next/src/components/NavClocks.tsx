import { useEffect, useState } from "react";

import { useClock } from "src/components/ClockProvider";
import { formatClock, formatUtcClock } from "src/utils/clock";

function Clock({ label, value, title }: { label: string; value: string; title?: string }) {
  return (
    <div className="text-right leading-tight" title={title}>
      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </div>
      <div className="w-[11ch] whitespace-nowrap font-mono text-base font-medium tabular-nums">{value}</div>
    </div>
  );
}

/** Two matching live clocks for the header: the viewer's own time and UTC, plus the 12h/24h toggle. */
export default function NavClocks() {
  const { now, timeFormat, setTimeFormat } = useClock();
  // Pages are prerendered; show placeholders until mounted so server and browser agree.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const tz = mounted ? Intl.DateTimeFormat().resolvedOptions().timeZone : "";
  const placeholder = "--:--:--";

  return (
    <div className="flex items-center gap-4">
      <Clock
        label="Your time"
        title={tz}
        value={mounted ? formatClock(now, tz, timeFormat, true) : placeholder}
      />
      <Clock label="UTC" value={mounted ? formatUtcClock(now) : placeholder} />
      <button
        type="button"
        onClick={() => setTimeFormat(timeFormat === "12h" ? "24h" : "12h")}
        title="Switch your time between 12-hour and 24-hour"
        className="w-10 shrink-0 rounded py-0.5 text-center text-xs font-semibold tabular-nums text-slate-600 ring-1 ring-slate-300 hover:bg-slate-100"
      >
        {timeFormat}
      </button>
    </div>
  );
}
