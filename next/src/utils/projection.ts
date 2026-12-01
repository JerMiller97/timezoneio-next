import { unwrapRing, type Polygon } from "src/utils/topo";

/** Width of the map in SVG units; the height follows from the projection's aspect ratio. */
export const MAP_WIDTH = 1000;

const RAD = Math.PI / 180;

/** Natural Earth projection (the polynomial form), in unit-sphere coordinates. */
function naturalEarth(lonDeg: number, latDeg: number): [number, number] {
  const lambda = lonDeg * RAD;
  const phi = latDeg * RAD;
  const p2 = phi * phi;
  const p4 = p2 * p2;
  return [
    lambda * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))),
    phi * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))),
  ];
}

const HALF_X = naturalEarth(180, 0)[0];
const HALF_Y = naturalEarth(0, 90)[1];
const SCALE = MAP_WIDTH / (2 * HALF_X);
export const MAP_HEIGHT = 2 * HALF_Y * SCALE;

/** [lon, lat] in degrees to SVG coordinates: (0,0) is the top-left (-180, 90), north is up. */
export function project(lon: number, lat: number): [number, number] {
  const [x, y] = naturalEarth(lon, lat);
  return [MAP_WIDTH / 2 + x * SCALE, MAP_HEIGHT / 2 - y * SCALE];
}

/** SVG path data for polygons, rounded to 1 decimal to keep the markup small. */
export function polygonsToPath(polygons: Polygon[]): string {
  const r = (n: number) => Math.round(n * 10) / 10;
  let d = "";
  for (const polygon of polygons) {
    for (const ring of polygon) {
      const points = unwrapRing(ring);
      const lons = points.map((p) => p[0]);
      // A ring that spills past +/-180 is also drawn one world over, so it shows on the other edge too.
      const shifts = [0];
      if (Math.max(...lons) > 180) shifts.push(-360);
      if (Math.min(...lons) < -180) shifts.push(360);
      for (const shift of shifts) {
        points.forEach(([lon, lat], i) => {
          const [x, y] = project(lon + shift, lat);
          d += `${i === 0 ? "M" : "L"}${r(x)} ${r(y)}`;
        });
        d += "Z";
      }
    }
  }
  return d;
}
