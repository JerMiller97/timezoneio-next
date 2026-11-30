import { describe, expect, it } from "vitest";

import {
  DEFAULT_WORK_END,
  DEFAULT_WORK_START,
  formatMinutes,
  isValidWorkHours,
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
