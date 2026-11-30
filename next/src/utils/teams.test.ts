import { describe, expect, it } from "vitest";
import {
  MAX_COMPARED_TEAMS,
  mergePeople,
  parseSlugs,
  serializeSlugs,
  toggleSlug,
} from "src/utils/teams";
import { makeUser } from "src/utils/testHelpers";

describe("parseSlugs", () => {
  it("splits, trims and de-duplicates", () => {
    expect(parseSlugs("a, b ,a,,c")).toEqual(["a", "b", "c"]);
  });
  it("handles missing and repeated query values", () => {
    expect(parseSlugs(undefined)).toEqual([]);
    expect(parseSlugs("")).toEqual([]);
    expect(parseSlugs(["a,b", "c"])).toEqual(["a", "b", "c"]);
  });
  it("caps the number of teams", () => {
    const many = Array.from({ length: 50 }, (_, i) => `t${i}`).join(",");
    expect(parseSlugs(many)).toHaveLength(MAX_COMPARED_TEAMS);
  });
});

describe("toggleSlug / serializeSlugs", () => {
  it("adds and removes while keeping order", () => {
    expect(toggleSlug(["a", "b"], "c")).toEqual(["a", "b", "c"]);
    expect(toggleSlug(["a", "b", "c"], "b")).toEqual(["a", "c"]);
  });
  it("round-trips through parseSlugs", () => {
    expect(parseSlugs(serializeSlugs(["x", "y"]))).toEqual(["x", "y"]);
  });
});

describe("mergePeople", () => {
  it("lists a person on several teams once", () => {
    const ann = makeUser({ id: "1", name: "Ann" });
    const bob = makeUser({ id: "2", name: "Bob" });
    const cyd = makeUser({ id: "3", name: "Cyd" });
    expect(mergePeople([[ann, bob], [bob, cyd]]).map((p) => p.id)).toEqual(["1", "2", "3"]);
  });
  it("returns an empty list for no teams", () => {
    expect(mergePeople([])).toEqual([]);
  });
});
