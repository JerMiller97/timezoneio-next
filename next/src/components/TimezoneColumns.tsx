import { useState } from "react";
import Link from "next/link";

import type { TimezoneGroup } from "src/utils/transform";
import { getMostPopularCity } from "src/utils/groups";
import { formatClockAtOffset } from "src/utils/clock";
import { isWorkingAt } from "src/utils/workHours";
import { useClock } from "src/components/ClockProvider";
import Avatar from "src/components/Avatar";
import TimeSlider from "src/components/TimeSlider";

/**
 * The column-per-timezone display used by the team page and the compare page, with a time
 * slider: drag to see every column (and who is within working hours) at now +/- up to 12 hours.
 */
export default function TimezoneColumns({ timezones }: { timezones: TimezoneGroup[] }) {
  const { now, timeFormat } = useClock();
  const [offset, setOffset] = useState(0);
  const shown = new Date(now.getTime() + offset * 60_000);

  return (
    <div className="px-6 pb-28 pt-2">
      {/* Same card, same spot as on the map view (bottom left of the window). */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 p-4">
        <div className="pointer-events-auto max-w-2xl rounded-xl bg-white/90 p-3 shadow-lg ring-1 ring-slate-200 backdrop-blur">
          <TimeSlider offset={offset} onChange={setOffset} />
        </div>
      </div>

      <div className="flex-cols mt-4 flex justify-center gap-4">
        {timezones.map((t) => (
          <div key={t.utcOffset} className="w-24 text-center">
            <h2 className="whitespace-nowrap font-medium tabular-nums">{formatClockAtOffset(shown, t.utcOffset, timeFormat)}</h2>
            <p className="mw-full h-5 truncate text-xs text-slate-500">
              {getMostPopularCity(t.people)}
            </p>
            <div className="mt-4">
              {t.people.map((p) => {
                const working = isWorkingAt(shown, p.tz, p.workStart, p.workEnd);
                return (
                  <Link
                    key={p.id}
                    href={`/person/${p.id}`}
                    className="my-2 block rounded-lg hover:bg-slate-50"
                    title={working ? `${p.name}: in working hours` : `${p.name}: outside working hours`}
                  >
                    <div
                      className={
                        "mx-auto w-fit rounded-full p-0.5 ring-2 transition " +
                        (working ? "ring-emerald-500" : "opacity-50 ring-transparent")
                      }
                    >
                      <Avatar src={p.avatar} name={p.name} color={p.avatarColor} size={64} />
                    </div>
                    <div className="mt-1 h-5 overflow-hidden text-ellipsis text-sm text-slate-600">
                      {p.name}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
