import { useEffect, useState } from "react";

import { useClock } from "src/components/ClockProvider";
import { formatClock, formatOffset } from "src/utils/clock";

/** How far the slider reaches either side of now, and its step. */
export const SLIDER_RANGE_MINUTES = 12 * 60;
const SLIDER_STEP_MINUTES = 15;

type Props = {
  /** Minutes from now (negative = the past). */
  offset: number;
  onChange: (minutes: number) => void;
};

function dayName(date: Date, tz: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: tz }).format(date);
  } catch {
    return "";
  }
}

/** One of the two readouts: a label with the weekday, over a fixed-width time so nothing jumps. */
function Readout({ label, day, value, title }: { label: string; day: string; value: string; title?: string }) {
  return (
    <div className="shrink-0 text-right leading-tight" title={title}>
      <div className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        {label} {day}
      </div>
      <div className="w-[8ch] whitespace-nowrap font-mono text-sm font-medium tabular-nums text-slate-900">{value}</div>
    </div>
  );
}

/** "What time is it for everyone at now +/- up to 12 hours?" with a reset button. */
export default function TimeSlider({ offset, onChange }: Props) {
  const { now, timeFormat } = useClock();
  // Prerendered pages show placeholders until mounted so server and browser agree.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const tz = mounted ? Intl.DateTimeFormat().resolvedOptions().timeZone : "";
  const shown = new Date(now.getTime() + offset * 60_000);

  return (
    <div>
      <div className="flex items-center gap-3">
        <label
          htmlFor="time-slider"
          className="w-20 shrink-0 whitespace-nowrap text-right text-sm font-semibold tabular-nums text-slate-700"
        >
          {formatOffset(offset)}
        </label>
        <input
          id="time-slider"
          type="range"
          min={-SLIDER_RANGE_MINUTES}
          max={SLIDER_RANGE_MINUTES}
          step={SLIDER_STEP_MINUTES}
          value={offset}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Time offset from now"
          aria-valuetext={formatOffset(offset)}
          className="min-w-0 flex-1 accent-sky-700"
        />
        <Readout
          label="Your time"
          day={mounted ? dayName(shown, tz) : ""}
          value={mounted ? formatClock(shown, tz, timeFormat) : "--:--"}
          title={tz}
        />
        <Readout
          label="UTC"
          day={mounted ? dayName(shown, "UTC") : ""}
          value={mounted ? formatClock(shown, "UTC", "24h") : "--:--"}
        />
        <button
          type="button"
          onClick={() => onChange(0)}
          disabled={offset === 0}
          className="shrink-0 rounded-full px-3 py-1 text-sm font-semibold text-sky-700 ring-1 ring-slate-300 hover:bg-slate-50 disabled:opacity-40"
        >
          Now
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        <span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-500" /> in working hours
      </p>
    </div>
  );
}
