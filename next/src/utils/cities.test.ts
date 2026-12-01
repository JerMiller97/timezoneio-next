import { describe, expect, it } from "vitest";

import { buildCityIndex, cityLabel, normalizeText, searchCities, type City } from "./cities";

const city = (over: Partial<City>): City => ({
  name: "X",
  province: "",
  country: "Nowhere",
  iso2: "NW",
  lat: 0,
  lng: 0,
  pop: 1,
  timezone: "UTC",
  ...over,
});

const index = buildCityIndex([
  city({ name: "Lisbon", province: "Lisboa", country: "Portugal", iso2: "PT", pop: 500, timezone: "Europe/Lisbon" }),
  city({ name: "Lisbon", province: "Ohio", country: "United States of America", iso2: "US", pop: 3 }),
  city({ name: "São Paulo", province: "São Paulo", country: "Brazil", iso2: "BR", pop: 12000 }),
  city({ name: "New York", province: "New York", country: "United States of America", iso2: "US", pop: 8000 }),
  city({ name: "York", province: "England", country: "United Kingdom", iso2: "GB", pop: 200 }),
]);

describe("normalizeText", () => {
  it("lowercases, strips accents and collapses spaces", () => {
    expect(normalizeText("  São   Paulo ")).toBe("sao paulo");
  });
});

describe("cityLabel", () => {
  it("includes the province and country", () => {
    expect(cityLabel(city({ name: "Lisbon", province: "Lisboa", country: "Portugal" }))).toBe(
      "Lisbon, Lisboa, Portugal"
    );
  });
  it("skips a province that repeats the city or is empty", () => {
    expect(cityLabel(city({ name: "New York", province: "New York", country: "USA" }))).toBe("New York, USA");
    expect(cityLabel(city({ name: "Monaco", province: "", country: "Monaco" }))).toBe("Monaco, Monaco");
  });
});

describe("searchCities", () => {
  it("needs at least two characters", () => {
    expect(searchCities(index, "l")).toEqual([]);
    expect(searchCities(index, "")).toEqual([]);
  });

  it("matches by prefix, biggest city first", () => {
    const found = searchCities(index, "lis");
    expect(found.map((c) => c.province)).toEqual(["Lisboa", "Ohio"]);
  });

  it("ignores case and accents", () => {
    expect(searchCities(index, "SAO pa")[0]?.name).toBe("São Paulo");
    expect(searchCities(index, "são")[0]?.name).toBe("São Paulo");
  });

  it("ranks a name prefix above a later word match", () => {
    expect(searchCities(index, "york").map((c) => c.name)).toEqual(["York", "New York"]);
  });

  it("narrows by the part after a comma (province, country or code)", () => {
    expect(searchCities(index, "lisbon, port").map((c) => c.country)).toEqual(["Portugal"]);
    expect(searchCities(index, "lisbon, us").map((c) => c.province)).toEqual(["Ohio"]);
  });

  it("respects the limit and returns [] for no match", () => {
    expect(searchCities(index, "lis", 1)).toHaveLength(1);
    expect(searchCities(index, "zzzz")).toEqual([]);
  });
});
