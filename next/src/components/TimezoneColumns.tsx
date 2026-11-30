import Link from "next/link";

import type { TimezoneGroup } from "src/utils/transform";
import { getMostPopularCity } from "src/utils/groups";
import { formatClockAtOffset } from "src/utils/clock";
import { useClock } from "src/components/ClockProvider";
import Avatar from "src/components/Avatar";

/** The column-per-timezone display used by the team page and the compare page. */
export default function TimezoneColumns({ timezones }: { timezones: TimezoneGroup[] }) {
  const { now, timeFormat } = useClock();
  return (
    <div className="flex-cols flex justify-center gap-4 px-6 py-6">
      {timezones.map((t) => (
        <div key={t.utcOffset} className="w-24 text-center">
          <h2 className="font-medium">{formatClockAtOffset(now, t.utcOffset, timeFormat)}</h2>
          <p className="mw-full h-5 truncate text-xs text-slate-500">
            {getMostPopularCity(t.people)}
          </p>
          <div className="mt-4">
            {t.people.map((p) => (
              <Link
                key={p.id}
                href={`/person/${p.id}`}
                className="my-2 block rounded-lg hover:bg-slate-50"
              >
                <Avatar
                  src={p.avatar}
                  name={p.name}
                  color={p.avatarColor}
                  size={64}
                  className="mx-auto"
                />
                <div className="mt-1 h-5 overflow-hidden text-ellipsis text-sm text-slate-600">
                  {p.name}
                </div>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
