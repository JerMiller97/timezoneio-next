import { describe, expect, it } from "vitest";

import {
  DEFAULT_WORK_END,
  DEFAULT_WORK_START,
  formatMinutes,
  isValidWorkHours,
  isWorkingAt,
  parseTimeInput,
  toTimeInput,
} from "./workHours";

describe("work hours", () => {
  it("defaults to 9:00-17:00", () => {
    expect(DEFAULT_WORK_START).toBe(540);
    expect(DEFAULT_WORK_END).toBe(1020);
    expect(isValidWorkHours(DEFAULT_WORK_START, DEFAULT_WORK_END)).toBe(true);
  });

  it("validates ranges", () => {
    expect(isValidWorkHours(0, 1440)).toBe(true);
    expect(isValidWorkHours(600, 600)).toBe(false); // empty
    expect(isValidWorkHours(1020, 540)).toBe(false); // overnight not supported
    expect(isValidWorkHours(-1, 100)).toBe(false);
    expect(isValidWorkHours(0, 1441)).toBe(false);
    expect(isValidWorkHours(1.5, 100)).toBe(false);
  });

  it("formats minutes as 12-hour times", () => {
    expect(formatMinutes(540)).toBe("9:00 am");
    expect(formatMinutes(0)).toBe("12:00 am");
    expect(formatMinutes(720)).toBe("12:00 pm");
    expect(formatMinutes(1020)).toBe("5:00 pm");
    expect(formatMinutes(1439)).toBe("11:59 pm");
    expect(formatMinutes(1440)).toBe("12:00 am");
  });

  it("parses time input values", () => {
    expect(parseTimeInput("09:30")).toBe(570);
    expect(parseTimeInput("9:05")).toBe(545);
    expect(parseTimeInput("00:00")).toBe(0);
    expect(parseTimeInput("24:00")).toBeNull();
    expect(parseTimeInput("12:60")).toBeNull();
    expect(parseTimeInput("noon")).toBeNull();
  });

  it("round-trips through time input strings", () => {
    expect(toTimeInput(570)).toBe("09:30");
    expect(toTimeInput(1440)).toBe("23:59");
    expect(parseTimeInput(toTimeInput(1020))).toBe(1020);
  });
});

describe("formatMinutes in 24h", () => {
  it("writes HH:MM", () => {
    expect(formatMinutes(540, "24h")).toBe("09:00");
    expect(formatMinutes(1020, "24h")).toBe("17:00");
    expect(formatMinutes(0, "24h")).toBe("00:00");
    expect(formatMinutes(1439, "24h")).toBe("23:59");
  });
  it("shows the end of the day as 24:00", () => {
    expect(formatMinutes(1440, "24h")).toBe("24:00");
  });
  it("keeps 12h as the default", () => {
    expect(formatMinutes(540)).toBe("9:00 am");
    expect(formatMinutes(540, "12h")).toBe("9:00 am");
  });
});

describe("isWorkingAt", () => {
  const noonUtc = new Date("2024-01-15T12:00:00Z");

  it("is true inside the person's local working hours", () => {
    expect(isWorkingAt(noonUtc, "UTC", 540, 1020)).toBe(true);
    // 12:00 UTC is 07:00 in New York: before a 9:00 start
    expect(isWorkingAt(noonUtc, "America/New_York", 540, 1020)).toBe(false);
  });

  it("includes the start minute and excludes the end minute", () => {
    expect(isWorkingAt(new Date("2024-01-15T09:00:00Z"), "UTC", 540, 1020)).toBe(true);
    expect(isWorkingAt(new Date("2024-01-15T17:00:00Z"), "UTC", 540, 1020)).toBe(false);
  });

  it("is false for an unknown timezone", () => {
    expect(isWorkingAt(noonUtc, "Not/AZone", 0, 1440)).toBe(false);
  });
});
