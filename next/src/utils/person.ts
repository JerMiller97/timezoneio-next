import moment from "moment-timezone";
import { z } from "zod";

import { isValidAvatarColor } from "./avatar";
import {
  DEFAULT_WORK_END,
  DEFAULT_WORK_START,
  isValidWorkHours,
} from "./workHours";

export function isValidTimezone(tz: string): boolean {
  return !!moment.tz.zone(tz);
}

/** All IANA timezone names, for the timezone picker. */
export function timezoneNames(): string[] {
  return moment.tz.names();
}

/** Shared by the edit form (client) and the tRPC procedures (server). */
export const personSchema = z
  .object({
    name: z.string().trim().min(1, "Please enter a name").max(100),
    location: z
      .string()
      .trim()
      .max(200)
      .nullish()
      .transform((v) => v || null),
    /** Map pin from a picked city; `null` clears it, omitted leaves it unchanged. */
    lat: z.number().min(-90).max(90).nullish(),
    long: z.number().min(-180).max(180).nullish(),
    tz: z.string().refine(isValidTimezone, "Please pick a valid timezone"),
    avatarColor: z
      .string()
      .refine(isValidAvatarColor, "Expected #rrggbb")
      .optional(),
    workStart: z.number().int().default(DEFAULT_WORK_START),
    workEnd: z.number().int().default(DEFAULT_WORK_END),
  })
  .refine((v) => isValidWorkHours(v.workStart, v.workEnd), {
    message: "Work hours must start before they end (same day)",
    path: ["workEnd"],
  });

export type PersonInput = z.input<typeof personSchema>;

/** Alphabetical by name (case-insensitive), then id, like legacy `userSort`. */
export function sortPeople<T extends { id: string; name: string | null }>(
  people: T[]
): T[] {
  return [...people].sort(
    (a, b) =>
      (a.name ?? "").localeCompare(b.name ?? "", undefined, {
        sensitivity: "base",
      }) || a.id.localeCompare(b.id)
  );
}
