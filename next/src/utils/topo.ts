/** Just enough TopoJSON decoding to draw polygons (so no `topojson-client` dependency). */
export type Position = [number, number];
export type Ring = Position[];
/** A polygon: the outer ring first, then any holes. */
export type Polygon = Ring[];

type Geometry = {
  type: string;
  arcs?: unknown;
  geometries?: Geometry[];
};

export type Topology = {
  arcs: number[][][];
  transform?: { scale: [number, number]; translate: [number, number] };
  objects: Record<string, Geometry>;
};

/** Turns the delta-encoded, quantized arcs into absolute [lon, lat] points. */
export function decodeArcs(topology: Topology): Position[][] {
  const { scale, translate } = topology.transform ?? { scale: [1, 1], translate: [0, 0] };
  return topology.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx = 0, dy = 0]) => {
      x += dx;
      y += dy;
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]] as Position;
    });
  });
}

/** Joins arcs into one ring. A negative index `~i` means arc `i` walked backwards. */
function buildRing(decoded: Position[][], indexes: number[]): Ring {
  const ring: Ring = [];
  for (const index of indexes) {
    const arc = index >= 0 ? decoded[index] : decoded[~index]?.slice().reverse();
    if (!arc) continue;
    // Each arc starts where the previous one ended; don't repeat that point.
    ring.push(...(ring.length ? arc.slice(1) : arc));
  }
  return ring;
}

/** All polygons of a named object (e.g. "countries" or "land"); Polygons and MultiPolygons only. */
export function polygonsOf(topology: Topology, objectName: string): Polygon[] {
  const decoded = decodeArcs(topology);
  const root = topology.objects[objectName];
  const polygons: Polygon[] = [];

  const visit = (g: Geometry) => {
    if (g.type === "GeometryCollection") g.geometries?.forEach(visit);
    else if (g.type === "Polygon") {
      polygons.push((g.arcs as number[][]).map((r) => buildRing(decoded, r)));
    } else if (g.type === "MultiPolygon") {
      for (const poly of g.arcs as number[][][]) {
        polygons.push(poly.map((r) => buildRing(decoded, r)));
      }
    }
  };
  if (root) visit(root);
  return polygons;
}

/**
 * Makes a ring continuous in longitude so it can be drawn on a flat map. world-atlas rings are
 * spherical: one that crosses the antimeridian jumps from ~180 to ~-180, which would draw a line
 * across the whole map. Here each point is shifted by +/-360 to stay within 180 of the previous
 * one (Russia then runs to ~190). A ring that winds right round a pole (Antarctica) ends 360
 * degrees from where it started; it is closed along the pole so it fills correctly.
 */
export function unwrapRing(ring: Ring): Ring {
  const first = ring[0];
  if (!first) return [];
  const out: Ring = [first];
  let prev = first[0];
  for (const [lon, lat] of ring.slice(1)) {
    let l = lon;
    while (l - prev > 180) l -= 360;
    while (l - prev < -180) l += 360;
    out.push([l, lat]);
    prev = l;
  }
  const last = out[out.length - 1] as Position;
  if (Math.abs(last[0] - first[0]) > 180) {
    const meanLat = out.reduce((sum, p) => sum + p[1], 0) / out.length;
    const pole = meanLat < 0 ? -90 : 90;
    out.push([last[0], pole], [first[0], pole]);
  }
  return out;
}
