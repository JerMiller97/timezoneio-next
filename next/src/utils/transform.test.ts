import { afterEach, describe, expect, it, vi } from "vitest";

import { groupByTimezones } from "./transform";
import { makeUser } from "./testHelpers";

afterEach(() => {
  vi.useRealTimers();
});

describe("groupByTimezones", () => {
  it("returns no groups for no users", () => {
    expect(groupByTimezones([])).toEqual([]);
  });

  it("groups users that share a UTC offset", () => {
    const groups = groupByTimezones([
      makeUser({ id: "a", tz: "Asia/Tokyo" }),
      makeUser({ id: "b", tz: "Asia/Seoul" }), // also UTC+9, no DST
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.utcOffset).toBe(540);
    expect(groups[0]?.people.map((p) => p.id)).toEqual(["a", "b"]);
  });

  it("sorts groups by offset, west to east", () => {
    const groups = groupByTimezones([
      makeUser({ id: "tokyo", tz: "Asia/Tokyo" }), // +540
      makeUser({ id: "utc", tz: "UTC" }), // 0
      makeUser({ id: "anch", tz: "America/Anchorage" }), // negative
    ]);
    const offsets = groups.map((g) => g.utcOffset);
    expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
    expect(groups.map((g) => g.people[0]?.id)).toEqual(["anch", "utc", "tokyo"]);
  });

  it("keeps half-hour offsets as their own group", () => {
    const groups = groupByTimezones([
      makeUser({ tz: "Asia/Kolkata" }), // +330
      makeUser({ tz: "Asia/Dhaka" }), // +360
    ]);
    expect(groups.map((g) => g.utcOffset)).toEqual([330, 360]);
  });

  it("follows daylight saving time", () => {
    const user = makeUser({ tz: "America/New_York" });

    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-01-15T12:00:00Z"));
    expect(groupByTimezones([user])[0]?.utcOffset).toBe(-300); // EST

    vi.setSystemTime(new Date("2024-07-15T12:00:00Z"));
    expect(groupByTimezones([user])[0]?.utcOffset).toBe(-240); // EDT
  });

  it("merges zones that only line up in one season", () => {
    // In winter London is UTC+0; in summer it is UTC+1, matching Lagos year-round.
    const users = [
      makeUser({ id: "london", tz: "Europe/London" }),
      makeUser({ id: "lagos", tz: "Africa/Lagos" }),
    ];

    vi.useFakeTimers();
    vi.setSystemTime(new Date("2024-01-15T12:00:00Z"));
    expect(groupByTimezones(users)).toHaveLength(2);

    vi.setSystemTime(new Date("2024-07-15T12:00:00Z"));
    expect(groupByTimezones(users)).toHaveLength(1);
  });
});
