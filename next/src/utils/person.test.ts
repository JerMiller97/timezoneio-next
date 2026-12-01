import { describe, expect, it } from "vitest";

import {
  isValidTimezone,
  personSchema,
  sortPeople,
  timezoneNames,
} from "./person";

const valid = { name: "Ada", tz: "Europe/London" };

describe("personSchema", () => {
  it("accepts a minimal person and fills in defaults", () => {
    const parsed = personSchema.parse(valid);
    expect(parsed.workStart).toBe(540);
    expect(parsed.workEnd).toBe(1020);
    expect(parsed.location).toBeNull();
    expect(parsed.avatarColor).toBeUndefined();
  });

  it("trims the name and turns a blank location into null", () => {
    const parsed = personSchema.parse({ ...valid, name: "  Ada  ", location: "  " });
    expect(parsed.name).toBe("Ada");
    expect(parsed.location).toBeNull();
  });

  it("accepts a map pin and rejects out-of-range coordinates", () => {
    expect(personSchema.parse({ ...valid, lat: 38.7, long: -9.1 })).toMatchObject({ lat: 38.7, long: -9.1 });
    expect(personSchema.parse({ ...valid, lat: null, long: null })).toMatchObject({ lat: null, long: null });
    expect(personSchema.safeParse({ ...valid, lat: 91, long: 0 }).success).toBe(false);
    expect(personSchema.safeParse({ ...valid, lat: 0, long: 181 }).success).toBe(false);
  });

  it("rejects a blank name", () => {
    expect(personSchema.safeParse({ ...valid, name: "   " }).success).toBe(false);
  });

  it("rejects unknown timezones", () => {
    expect(personSchema.safeParse({ ...valid, tz: "Mars/Olympus" }).success).toBe(false);
  });

  it("rejects bad colors and bad work hours", () => {
    expect(personSchema.safeParse({ ...valid, avatarColor: "red" }).success).toBe(false);
    expect(
      personSchema.safeParse({ ...valid, workStart: 1000, workEnd: 900 }).success
    ).toBe(false);
  });
});

describe("timezones", () => {
  it("knows IANA names", () => {
    expect(isValidTimezone("America/New_York")).toBe(true);
    expect(isValidTimezone("nope")).toBe(false);
    expect(timezoneNames()).toContain("Asia/Tokyo");
  });
});

describe("sortPeople", () => {
  it("sorts by name ignoring case, then id, without mutating the input", () => {
    const people = [
      { id: "3", name: "bob" },
      { id: "2", name: "Alice" },
      { id: "1", name: "Alice" },
      { id: "4", name: null },
    ];
    const sorted = sortPeople(people);
    expect(sorted.map((p) => p.id)).toEqual(["4", "1", "2", "3"]);
    expect(people[0]?.id).toBe("3");
  });
});
