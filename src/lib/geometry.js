/** Of latitude. Multiply by the cosine of the latitude for longitude. */
export const METERS_PER_DEGREE = 111320;

/** Helpers for GeoJSON Polygon and MultiPolygon boundaries. */
const toPolygons = ({ type, coordinates }) => (type === 'Polygon' ? [coordinates] : coordinates);

export function getExtent(boundary) {
  const corners = toPolygons(boundary).flatMap(([outer]) => outer);
  const lngs = corners.map(([lng]) => lng);
  const lats = corners.map(([, lat]) => lat);
  return {
    west: Math.min(...lngs),
    east: Math.max(...lngs),
    south: Math.min(...lats),
    north: Math.max(...lats),
  };
}

function isInsideRing([x, y], ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export const isInside = (point, boundary) =>
  toPolygons(boundary).some(
    ([outer, ...holes]) =>
      isInsideRing(point, outer) && !holes.some((hole) => isInsideRing(point, hole)),
  );
