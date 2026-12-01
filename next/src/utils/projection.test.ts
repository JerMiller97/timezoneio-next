import { describe, expect, it } from "vitest";

import { MAP_HEIGHT, MAP_WIDTH, polygonsToPath, project } from "./projection";

describe("project", () => {
  it("puts (0, 0) in the centre", () => {
    const [x, y] = project(0, 0);
    expect(x).toBeCloseTo(MAP_WIDTH / 2);
    expect(y).toBeCloseTo(MAP_HEIGHT / 2);
  });

  it("maps the extremes to the edges", () => {
    expect(project(-180, 0)[0]).toBeCloseTo(0);
    expect(project(180, 0)[0]).toBeCloseTo(MAP_WIDTH);
    expect(project(0, 90)[1]).toBeCloseTo(0);
    expect(project(0, -90)[1]).toBeCloseTo(MAP_HEIGHT);
  });

  it("puts east to the right and north up", () => {
    expect(project(10, 0)[0]).toBeGreaterThan(project(0, 0)[0]);
    expect(project(0, 10)[1]).toBeLessThan(project(0, 0)[1]);
  });

  it("is a roughly 2:1 map (Natural Earth is about 1.9:1)", () => {
    const aspect = MAP_WIDTH / MAP_HEIGHT;
    expect(aspect).toBeGreaterThan(1.8);
    expect(aspect).toBeLessThan(2.1);
  });
});

describe("polygonsToPath", () => {
  it("writes one closed subpath per ring", () => {
    const d = polygonsToPath([[[[0, 0], [10, 0], [10, 10]]]]);
    expect(d.startsWith("M")).toBe(true);
    expect(d.match(/M/g)).toHaveLength(1);
    expect(d.match(/L/g)).toHaveLength(2);
    expect(d.endsWith("Z")).toBe(true);
  });
});

describe("polygonsToPath across the antimeridian", () => {
  it("draws a ring crossing 180 as a normal shape, with a copy on the other edge", () => {
    const d = polygonsToPath([[[[170, 60], [-170, 60], [-170, 70], [170, 70]]]]);
    expect(d.match(/M/g)).toHaveLength(2);
    // No segment may span the map: every x stays near an edge.
    const xs = [...d.matchAll(/[ML](-?[\d.]+) /g)].map((m) => Number(m[1]));
    const wide = xs.some((x) => x > MAP_WIDTH * 0.25 && x < MAP_WIDTH * 0.75);
    expect(wide).toBe(false);
  });
});
