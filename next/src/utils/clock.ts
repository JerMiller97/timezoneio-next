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
