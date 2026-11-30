import { describe, expect, it } from "vitest";

import { getMostPopularCity } from "./groups";

const loc = (location: string | null) => ({ location });

describe("getMostPopularCity", () => {
  it("returns an empty string for no people", () => {
    expect(getMostPopularCity([])).toBe("");
  });

  it("returns an empty string when nobody has a location", () => {
    expect(getMostPopularCity([loc(null), loc("")])).toBe("");
  });

  it("ignores missing locations", () => {
    expect(getMostPopularCity([loc(null), loc("Lisbon"), loc(null)])).toBe(
      "Lisbon"
    );
  });

  it("returns the most common location", () => {
    const people = [loc("Boston"), loc("New York"), loc("New York")];
    expect(getMostPopularCity(people)).toBe("New York");
  });

  it("breaks ties by first occurrence", () => {
    const people = [loc("Boston"), loc("New York"), loc("New York"), loc("Boston")];
    expect(getMostPopularCity(people)).toBe("Boston");
  });
});
