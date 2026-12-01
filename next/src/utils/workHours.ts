import { localMinutes, type TimeFormat } from "src/utils/clock";

/**
 * Working hours are stored as minutes after the person's *local* midnight
 * (0-1440). Same-day ranges only: start must be before end.
 */
export const DEFAULT_WORK_START = 9 * 60;
export const DEFAULT_WORK_END = 17 * 60;
export const MINUTES_PER_DAY = 24 * 60;

export function isValidWorkHours(start: number, end: number): boolean {
  return (
    Number.isInteger(start) &&
    Number.isInteger(end) &&
    start >= 0 &&
    end <= MINUTES_PER_DAY &&
    start < end
  );
}

/**
 * 540 -> "9:00 am", 0 -> "12:00 am", 720 -> "12:00 pm", 1440 -> "12:00 am";
 * in 24h: 540 -> "09:00", 1020 -> "17:00", 1440 -> "24:00" (end of day).
 */
export function formatMinutes(minutes: number, format: TimeFormat = "12h"): string {
  if (format === "24h") {
    const clamped = Math.min(Math.max(minutes, 0), MINUTES_PER_DAY);
    const p = (n: number) => String(n).padStart(2, "0");
    return `${p(Math.floor(clamped / 60))}:${p(clamped % 60)}`;
  }
  const wrapped = ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const h24 = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${h24 < 12 ? "am" : "pm"}`;
}

/** Parses "HH:MM" (24-hour, as from `<input type="time">`) to minutes, or null. */
export function parseTimeInput(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

/** Inverse of `parseTimeInput`: 570 -> "09:30" (1440 clamps to "23:59"). */
export function toTimeInput(minutes: number): string {
  const clamped = Math.min(Math.max(minutes, 0), MINUTES_PER_DAY - 1);
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** True if `date` falls inside [start, end) of the person's working hours, in their timezone `tz`. False if `tz` is unknown. */
export function isWorkingAt(date: Date, tz: string, start: number, end: number): boolean {
  const minutes = localMinutes(date, tz);
  return minutes !== null && minutes >= start && minutes < end;
}
