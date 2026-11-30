import { describe, expect, it } from "vitest";

import { slugify, uniqueSlug } from "./slug";

describe("slugify", () => {
  it("lowercases and joins words with dashes", () => {
    expect(slugify("My Awesome Team")).toBe("my-awesome-team");
    expect(slugify("a   b")).toBe("a-b");
  });

  it("drops punctuation and trims dashes", () => {
    expect(slugify("Dev & Ops!")).toBe("dev-ops");
    expect(slugify("--x--")).toBe("x");
    expect(slugify("A -- B")).toBe("a-b");
  });

  it("strips accents instead of dropping the letters", () => {
    expect(slugify("Café Crème")).toBe("cafe-creme");
  });

  it("falls back to 'team' when nothing usable is left", () => {
    expect(slugify("")).toBe("team");
    expect(slugify("   ")).toBe("team");
    expect(slugify("まつもと")).toBe("team");
    expect(slugify("!!!")).toBe("team");
  });

  it("caps the length without leaving a trailing dash", () => {
    const slug = slugify(`${"a".repeat(59)} bbbbbb`);
    expect(slug.length).toBeLessThanOrEqual(60);
    expect(slug.endsWith("-")).toBe(false);
  });
});

describe("uniqueSlug", () => {
  it("returns the base when it is free", () => {
    expect(uniqueSlug("acme", [])).toBe("acme");
    expect(uniqueSlug("acme", ["other"])).toBe("acme");
  });

  it("adds the first free numeric suffix", () => {
    expect(uniqueSlug("acme", ["acme"])).toBe("acme-2");
    expect(uniqueSlug("acme", ["acme", "acme-2"])).toBe("acme-3");
  });

  it("fills gaps and ignores unrelated slugs", () => {
    expect(uniqueSlug("acme", ["acme", "acme-3", "acmeco"])).toBe("acme-2");
  });
});
