export type TimeFormat = "12h" | "24h";

export function isTimeFormat(value: unknown): value is TimeFormat {
  return value === "12h" || value === "24h";
}

/** Formats `date` as a clock time in the IANA timezone `tz`: "3:05 pm" (12h) or "15:05" (24h); with seconds "3:05:22 pm" / "15:05:22". "" if `tz` is unknown. */
export function formatClock(
  date: Date,
  tz: string,
  format: TimeFormat = "12h",
  withSeconds = false
): string {
  try {
    const options: Intl.DateTimeFormatOptions =
      format === "24h"
        ? { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }
        : { hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz };
    if (withSeconds) options.second = "2-digit";
    return new Intl.DateTimeFormat("en-US", options)
      .format(date)
      .replace(/[\u202f\u00a0]/g, " ") // newer ICU puts a narrow no-break space before AM/PM
      .toLowerCase();
  } catch {
    return "";
  }
}

/** Like `formatClock`, for a fixed UTC offset in minutes (as produced by `groupByTimezones`). */
export function formatClockAtOffset(
  date: Date,
  offsetMinutes: number,
  format: TimeFormat = "12h"
): string {
  return formatClock(new Date(date.getTime() + offsetMinutes * 60_000), "UTC", format);
}

/** "23:00:22": UTC, always 24-hour with seconds, regardless of the display setting (the UI adds the "UTC" label). */
export function formatUtcClock(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(date.getUTCHours())}:${p(date.getUTCMinutes())}:${p(date.getUTCSeconds())}`;
}

/** Minutes after local midnight (0-1439) at `date` in the IANA timezone `tz`, or null if `tz` is unknown. */
export function localMinutes(date: Date, tz: string): number | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "numeric",
      hourCycle: "h23",
      timeZone: tz,
    }).formatToParts(date);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
    const h = get("hour");
    const m = get("minute");
    return Number.isNaN(h) || Number.isNaN(m) ? null : (h % 24) * 60 + m;
  } catch {
    return null;
  }
}

/** Label for a time-slider offset: 0 -> "Now", 180 -> "+3h", -90 -> "-1h 30m", 45 -> "+45m". */
export function formatOffset(minutes: number): string {
  if (minutes === 0) return "Now";
  const sign = minutes < 0 ? "-" : "+";
  const abs = Math.abs(minutes);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return sign + [h ? `${h}h` : "", m ? `${m}m` : ""].filter(Boolean).join(" ");
}

/** "GMT+05:30" -> "UTC+5:30", "GMT-08:00" -> "UTC-8", "GMT" -> "UTC". Unrecognised text is returned as is. */
export function gmtOffsetToUtcLabel(text: string): string {
  if (text === "GMT" || text === "UTC") return "UTC";
  const match = /^GMT([+-])(\d{1,2})(?::(\d{2}))?$/.exec(text);
  if (!match) return text;
  const [, sign, hours, minutes] = match;
  return `UTC${sign}${Number(hours)}${minutes && minutes !== "00" ? `:${minutes}` : ""}`;
}

/** The zone's offset from UTC at `date`, e.g. "UTC-5" (New York in winter) or "UTC+5:30". "" if `tz` is unknown. */
export function utcOffsetLabel(date: Date, tz: string): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "longOffset",
    }).formatToParts(date);
    const name = parts.find((p) => p.type === "timeZoneName")?.value;
    return name ? gmtOffsetToUtcLabel(name) : "";
  } catch {
    return "";
  }
}
