import { describe, expect, it } from "vitest";

import {
  AVATAR_COLORS,
  contrastRatio,
  defaultAvatarColor,
  getInitials,
  initialsFontSize,
  isValidAvatarColor,
  randomAvatarColor,
  readableTextColor,
} from "./avatar";

describe("getInitials", () => {
  it("uses the capital letters of the name", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
    expect(getInitials("Tim Berners-Lee")).toBe("TBL");
  });

  it("falls back to the upper-cased first character", () => {
    expect(getInitials("ada")).toBe("A");
    expect(getInitials("  ada lovelace ")).toBe("A");
  });

  it("returns ? for missing or blank names", () => {
    expect(getInitials(null)).toBe("?");
    expect(getInitials(undefined)).toBe("?");
    expect(getInitials("   ")).toBe("?");
  });

  it("handles non-Latin names", () => {
    expect(getInitials("まつもと")).toBe("ま");
  });
});

describe("avatar colors", () => {
  it("picks colors from the palette", () => {
    expect(AVATAR_COLORS).toContain(randomAvatarColor());
    expect(randomAvatarColor(() => 0)).toBe(AVATAR_COLORS[0]);
    expect(randomAvatarColor(() => 0.999999)).toBe(
      AVATAR_COLORS[AVATAR_COLORS.length - 1]
    );
  });

  it("covers the whole palette across the rng range", () => {
    const seen = new Set(
      AVATAR_COLORS.map((_, i) => randomAvatarColor(() => i / AVATAR_COLORS.length))
    );
    expect(seen.size).toBe(AVATAR_COLORS.length);
  });

  it("validates #rrggbb colors", () => {
    expect(isValidAvatarColor("#aBc123")).toBe(true);
    expect(isValidAvatarColor("#abc")).toBe(false);
    expect(isValidAvatarColor("red")).toBe(false);
    expect(isValidAvatarColor("#12345g")).toBe(false);
  });

  it("gives the same fallback color for the same name", () => {
    expect(defaultAvatarColor("Ada")).toBe(defaultAvatarColor("Ada"));
    expect(AVATAR_COLORS).toContain(defaultAvatarColor(null));
  });

  it("computes WCAG contrast", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 0);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 5);
  });

  it("chooses readable text for every palette color", () => {
    for (const color of AVATAR_COLORS) {
      const text = readableTextColor(color);
      expect(contrastRatio(color, text)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("keeps initials inside the circle by shrinking long ones", () => {
    expect(initialsFontSize("JM", 16, 7)).toBe(7); // short initials keep the preferred size
    for (const initials of ["A", "JM", "FNW", "JNMS", "LNRA"]) {
      const size = initialsFontSize(initials, 16, 7);
      expect(size * 0.7 * initials.length).toBeLessThanOrEqual(16 * 0.78 + 1e-9);
    }
    expect(initialsFontSize("JNMS", 16, 7)).toBeLessThan(initialsFontSize("JM", 16, 7));
  });
});
