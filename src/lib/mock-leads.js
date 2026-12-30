import { getExtent, isInside } from './geometry';

/**
 * Made-up leads for the prototype. Each lot always gets the same ones, so the map is stable between
 * visits. Replace `getMockLeads` with an API call when real leads exist.
 */
const LEADS_PER_1000_PEOPLE = [0.7, 1.6];
const MIN_LEADS = 3;
export const MAX_LEADS = 60;

/** Small seeded random number generator (mulberry32). */
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Leads cluster around a few busy spots, always inside the lot's boundary. */
export function getMockLeads({ id, population, boundary }) {
  if (!boundary) return [];
  const random = createRandom(id);
  const between = (min, max) => min + random() * (max - min);

  const { west, east, south, north } = getExtent(boundary);
  const pickInside = (pick) => {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const point = pick();
      if (isInside(point, boundary)) return point;
    }
    return null;
  };

  const anywhere = () => [between(west, east), between(south, north)];
  // Keep busy spots off the edge where the shape allows it, so heat stays mostly inside the lot.
  const awayFromEdge = () => {
    const [lng, lat] = anywhere();
    const [dx, dy] = [0.14 * (east - west), 0.14 * (north - south)];
    const around = [[lng - dx, lat], [lng + dx, lat], [lng, lat - dy], [lng, lat + dy]];
    return around.every((point) => isInside(point, boundary)) ? [lng, lat] : [NaN, NaN];
  };
  const spots = Array.from(
    { length: 2 + Math.floor(random() * 3) },
    () => pickInside(awayFromEdge) || pickInside(anywhere),
  ).filter(Boolean);
  if (!spots.length) return [];

  const count = Math.round(((population || 0) / 1000) * between(...LEADS_PER_1000_PEOPLE));
  // The sum of three random numbers is close enough to a bell curve.
  const spread = () => (random() + random() + random()) / 1.5 - 1;

  return Array.from({ length: Math.min(Math.max(count, MIN_LEADS), MAX_LEADS) }, (_, index) => {
    const spot = spots[Math.floor(random() ** 1.5 * spots.length)]; // Earlier spots are busier.
    const [lng, lat] =
      pickInside(() => [
        spot[0] + spread() * 0.24 * (east - west),
        spot[1] + spread() * 0.24 * (north - south),
      ]) || spot;
    return { id: `${id}-${index + 1}`, lotId: id, score: Math.round(between(50, 100)), lng, lat };
  });
}
