import { describe, expect, it } from "vitest";
import { formatClock, formatClockAtOffset, formatUtcClock, isTimeFormat } from "src/utils/clock";

describe("formatClock", () => {
  const noonUtc = new Date("2024-01-15T12:00:00Z");

  it("formats 12-hour by default", () => {
    expect(formatClock(noonUtc, "UTC")).toBe("12:00 pm");
    expect(formatClock(noonUtc, "America/New_York")).toBe("7:00 am");
    expect(formatClock(noonUtc, "Asia/Kolkata")).toBe("5:30 pm");
  });

  it("formats 24-hour with zero padding", () => {
    expect(formatClock(noonUtc, "Asia/Kolkata", "24h")).toBe("17:30");
    expect(formatClock(noonUtc, "America/New_York", "24h")).toBe("07:00");
  });

  it("can include seconds", () => {
    const t = new Date("2024-01-15T15:05:22Z");
    expect(formatClock(t, "UTC", "12h", true)).toBe("3:05:22 pm");
    expect(formatClock(t, "UTC", "24h", true)).toBe("15:05:22");
  });

  it("uses 00:xx, not 24:xx, just after midnight", () => {
    expect(formatClock(new Date("2024-01-15T00:05:00Z"), "UTC", "24h")).toBe("00:05");
    expect(formatClock(new Date("2024-01-15T00:05:00Z"), "UTC", "12h")).toBe("12:05 am");
  });

  it("honours daylight saving", () => {
    const summer = new Date("2024-07-15T12:00:00Z");
    expect(formatClock(summer, "America/New_York")).toBe("8:00 am");
  });

  it("returns an empty string for an invalid timezone", () => {
    expect(formatClock(noonUtc, "Not/AZone")).toBe("");
  });
});

describe("formatClockAtOffset", () => {
  const noonUtc = new Date("2024-01-15T12:00:00Z");
  it("applies a UTC offset in minutes", () => {
    expect(formatClockAtOffset(noonUtc, 330)).toBe("5:30 pm");
    expect(formatClockAtOffset(noonUtc, -300, "24h")).toBe("07:00");
    expect(formatClockAtOffset(noonUtc, 0)).toBe("12:00 pm");
  });
  it("rolls past midnight", () => {
    expect(formatClockAtOffset(new Date("2024-01-15T23:30:00Z"), 120, "24h")).toBe("01:30");
  });
});

describe("formatUtcClock", () => {
  it("is 24-hour with seconds", () => {
    expect(formatUtcClock(new Date("2024-01-15T23:00:22Z"))).toBe("23:00:22");
    expect(formatUtcClock(new Date("2024-01-15T00:00:05Z"))).toBe("00:00:05");
  });
});

describe("isTimeFormat", () => {
  it("accepts only 12h and 24h", () => {
    expect(isTimeFormat("12h")).toBe(true);
    expect(isTimeFormat("24h")).toBe(true);
    expect(isTimeFormat("military")).toBe(false);
    expect(isTimeFormat(null)).toBe(false);
  });
});
