import { describe, expect, it } from "vitest";
import {
  formatClock,
  formatClockAtOffset,
  formatOffset,
  formatUtcClock,
  isTimeFormat,
  gmtOffsetToUtcLabel,
  localMinutes,
  utcOffsetLabel,
} from "src/utils/clock";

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

describe("localMinutes", () => {
  it("returns minutes after local midnight in the given zone", () => {
    const d = new Date("2024-01-15T12:30:00Z");
    expect(localMinutes(d, "UTC")).toBe(12 * 60 + 30);
    expect(localMinutes(d, "America/New_York")).toBe(7 * 60 + 30);
    expect(localMinutes(d, "Asia/Kolkata")).toBe(18 * 60);
  });

  it("treats midnight as 0, not 1440", () => {
    expect(localMinutes(new Date("2024-01-15T00:00:00Z"), "UTC")).toBe(0);
  });

  it("follows daylight saving time", () => {
    const summer = new Date("2024-07-15T12:00:00Z");
    expect(localMinutes(summer, "America/New_York")).toBe(8 * 60);
  });

  it("returns null for an unknown zone", () => {
    expect(localMinutes(new Date(), "Not/AZone")).toBeNull();
  });
});

describe("formatOffset", () => {
  it("labels slider offsets", () => {
    expect(formatOffset(0)).toBe("Now");
    expect(formatOffset(180)).toBe("+3h");
    expect(formatOffset(-90)).toBe("-1h 30m");
    expect(formatOffset(45)).toBe("+45m");
    expect(formatOffset(-720)).toBe("-12h");
  });
});

describe("gmtOffsetToUtcLabel", () => {
  it("shortens Intl's long offsets", () => {
    expect(gmtOffsetToUtcLabel("GMT")).toBe("UTC");
    expect(gmtOffsetToUtcLabel("GMT+01:00")).toBe("UTC+1");
    expect(gmtOffsetToUtcLabel("GMT-08:00")).toBe("UTC-8");
    expect(gmtOffsetToUtcLabel("GMT+05:30")).toBe("UTC+5:30");
    expect(gmtOffsetToUtcLabel("GMT+12:45")).toBe("UTC+12:45");
  });
  it("passes other text through", () => {
    expect(gmtOffsetToUtcLabel("PST")).toBe("PST");
  });
});

describe("utcOffsetLabel", () => {
  const winter = new Date("2024-01-15T12:00:00Z");
  const summer = new Date("2024-07-15T12:00:00Z");

  it("gives the offset of a zone", () => {
    expect(utcOffsetLabel(winter, "UTC")).toBe("UTC");
    expect(utcOffsetLabel(winter, "Asia/Kolkata")).toBe("UTC+5:30");
    expect(utcOffsetLabel(winter, "America/New_York")).toBe("UTC-5");
  });
  it("follows daylight saving time", () => {
    expect(utcOffsetLabel(summer, "America/New_York")).toBe("UTC-4");
  });
  it("is empty for an unknown zone", () => {
    expect(utcOffsetLabel(winter, "Not/AZone")).toBe("");
  });
});
