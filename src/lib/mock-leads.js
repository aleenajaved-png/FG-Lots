import { METERS_PER_DEGREE, getExtent, isInside } from './geometry';

/**
 * Made-up leads for the prototype. Each lot always gets the same ones, so the map is stable between
 * visits. Replace `getMockLeads` with an API call when real leads exist.
 */
const LEADS_PER_1000_PEOPLE = [3.5, 8];
const MIN_LEADS = 3;
export const MAX_LEADS = 300;
/** Share of leads in a busy spot's own neighbourhoods. The rest are scattered around the spot. */
const IN_NEIGHBOURHOODS = 0.75;
/** How far things spread: a share of the lot, up to a limit, as people in large lots live in towns. */
const TOWN = { ratio: 0.24, maxMeters: 5000 };
const NEIGHBOURHOOD = { ratio: 0.08, maxMeters: 1200 };
const SCATTER = { ratio: 0.24, maxMeters: Infinity };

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

/**
 * Leads cluster around a few busy spots, each with several neighbourhoods, so there is finer detail
 * to find when zooming in. They are always inside the lot's boundary.
 */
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
    { length: 3 + Math.floor(random() * 3) },
    () => pickInside(awayFromEdge) || pickInside(anywhere),
  ).filter(Boolean);
  if (!spots.length) return [];

  // The sum of three random numbers is close enough to a bell curve.
  const spread = () => (random() + random() + random()) / 1.5 - 1;
  const metersPerLng = METERS_PER_DEGREE * Math.cos((((south + north) / 2) * Math.PI) / 180);
  const near = ([lng, lat], { ratio, maxMeters }) => {
    const reachLng = Math.min(ratio * (east - west), maxMeters / metersPerLng);
    const reachLat = Math.min(ratio * (north - south), maxMeters / METERS_PER_DEGREE);
    return pickInside(() => [lng + spread() * reachLng, lat + spread() * reachLat]) || [lng, lat];
  };

  const neighbourhoods = spots.map((spot) =>
    Array.from({ length: 5 + Math.floor(random() * 4) }, () => near(spot, TOWN)),
  );

  const count = Math.round(((population || 0) / 1000) * between(...LEADS_PER_1000_PEOPLE));
  return Array.from({ length: Math.min(Math.max(count, MIN_LEADS), MAX_LEADS) }, (_, index) => {
    const spot = Math.floor(random() ** 1.2 * spots.length); // Earlier spots are busier.
    const choices = neighbourhoods[spot];
    const [lng, lat] =
      random() < IN_NEIGHBOURHOODS
        ? near(choices[Math.floor(random() * choices.length)], NEIGHBOURHOOD)
        : near(spots[spot], SCATTER);
    return { id: `${id}-${index + 1}`, lotId: id, score: Math.round(between(50, 100)), lng, lat };
  });
}
