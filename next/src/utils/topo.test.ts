import { describe, expect, it } from "vitest";

import { decodeArcs, polygonsOf, unwrapRing, type Topology } from "./topo";

// Two squares sharing the edge x=1: arc 0 is the shared edge, 1 and 2 are the outer parts.
// Quantized: scale 1, translate 0, so deltas are plain.
const topology: Topology = {
  transform: { scale: [1, 1], translate: [0, 0] },
  arcs: [
    [[1, 0], [0, 1]], // 0: (1,0) -> (1,1)
    [[1, 1], [-1, 0], [0, -1], [1, 0]], // 1: (1,1) -> (0,1) -> (0,0) -> (1,0)
    [[1, 0], [1, 0], [0, 1], [-1, 0]], // 2: (1,0) -> (2,0) -> (2,1) -> (1,1)
  ],
  objects: {
    land: {
      type: "GeometryCollection",
      geometries: [
        { type: "Polygon", arcs: [[0, 1]] }, // left square: shared edge up, then arc 1 around back
        { type: "MultiPolygon", arcs: [[[2, ~0]]] }, // right square: arc 2 then the shared edge backwards
      ],
    },
  },
};

describe("decodeArcs", () => {
  it("accumulates deltas and applies the transform", () => {
    const t: Topology = {
      transform: { scale: [2, 10], translate: [-5, 100] },
      arcs: [[[0, 0], [1, 1], [1, -1]]],
      objects: {},
    };
    expect(decodeArcs(t)[0]).toEqual([[-5, 100], [-3, 110], [-1, 100]]);
  });

  it("works without a transform", () => {
    const t: Topology = { arcs: [[[1, 2], [3, 4]]], objects: {} };
    expect(decodeArcs(t)[0]).toEqual([[1, 2], [4, 6]]);
  });
});

describe("polygonsOf", () => {
  it("joins arcs into rings, without repeating shared points", () => {
    const polys = polygonsOf(topology, "land");
    expect(polys).toHaveLength(2);
    expect(polys[0]?.[0]).toEqual([[1, 0], [1, 1], [0, 1], [0, 0], [1, 0]]);
  });

  it("walks a negative arc index backwards", () => {
    const right = polygonsOf(topology, "land")[1]?.[0];
    // arc 2: (1,0) (2,0) (2,1) (1,1); then ~0 reversed: (1,1) (1,0)
    expect(right).toEqual([[1, 0], [2, 0], [2, 1], [1, 1], [1, 0]]);
  });

  it("returns [] for an unknown object", () => {
    expect(polygonsOf(topology, "nope")).toEqual([]);
  });
});

describe("unwrapRing", () => {
  it("keeps a ring that crosses the antimeridian continuous", () => {
    const ring = unwrapRing([[170, 60], [-170, 60], [-170, 70], [170, 70], [170, 60]]);
    expect(ring.map((p) => p[0])).toEqual([170, 190, 190, 170, 170]);
  });

  it("leaves an ordinary ring alone", () => {
    const ring: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 0]];
    expect(unwrapRing(ring)).toEqual(ring);
  });

  it("closes a ring that winds round the south pole along the pole", () => {
    const ring = unwrapRing([[-180, -80], [-90, -80], [0, -80], [90, -80], [180, -80], [-180, -80]]);
    expect(ring.slice(-2)).toEqual([[180, -90], [-180, -90]]);
  });

  it("returns [] for an empty ring", () => {
    expect(unwrapRing([])).toEqual([]);
  });
});
