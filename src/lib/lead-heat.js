import { METERS_PER_DEGREE, getExtent } from './geometry';
import { MAX_LEADS, getMockLeads } from './mock-leads';

/** Flame colours by heat, from 0 (few leads) to 1 (many): blue edge, yellow, orange, red core. */
const FLAME = [
  [0.02, 'rgba(64, 124, 255, 0.08)'],
  [0.06, 'rgba(66, 136, 255, 0.34)'],
  [0.11, 'rgba(84, 184, 255, 0.52)'],
  [0.16, 'rgba(176, 222, 232, 0.6)'], // Pale steps, so blue doesn't turn green on its way to yellow.
  [0.21, 'rgba(255, 240, 160, 0.7)'],
  [0.29, 'rgba(255, 219, 46, 0.82)'],
  [0.44, 'rgba(255, 152, 20, 0.92)'],
  [0.68, 'rgba(248, 74, 26, 0.97)'],
  [0.95, 'rgb(207, 15, 15)'],
];

export const FLAME_GRADIENT = `linear-gradient(to right, ${FLAME.map(
  ([heat, color]) => `${color} ${heat * 100}%`,
).join(', ')})`;

const METERS_PER_PIXEL_AT_ZOOM_0 = 78271.5;
/** How far heat spreads at first, relative to its lot, and never less than this many meters. */
const WIDE_BLUR = { ratio: 0.27, minMeters: 500 };
/** Zooming in tightens the blur down to this many meters, and no further. */
const DETAIL_BLUR_METERS = 250;
/** Heat never gets tighter than the area holding this many leads, so a lone lead stays vague. */
const MIN_LEADS_IN_BLUR = 8;
/** The blurs tried for each area, as multiples of the one before. */
const BLUR_STEP = 1.3;
/** Smallest blur on screen, so lots never shrink to dots when zoomed out. */
const MIN_BLUR_PIXELS = 16;
/** Zooming in holds the blur at this size on screen, which is what brings out the detail. */
const SHARP_BLUR_PIXELS = 40;
/** Zoom levels each lot's heat is worked out for. The ones in between are blended. */
const HEAT_ZOOMS = [6, 8, 10, 12, 14, 16];
/**
 * Scattered leads need a wider blur than their lot's densest spot, so they are drawn fainter, down to
 * this share. Otherwise they haze over the streets around hot spots.
 */
const FAINTEST_SCATTER = 0.2;
/** MapLibre's heat value at the centre of a single point of weight 1. */
const PEAK_OF_ONE_POINT = 0.3989;

const cache = new Map();

/** Merges leads into small areas. Only the areas' centres are drawn, never a lead's position. */
function groupIntoAreas(leads, areaSize, metersPerLng) {
  const areas = new Map();
  leads.forEach(({ lng, lat, score }) => {
    const column = Math.floor((lng * metersPerLng) / areaSize);
    const row = Math.floor((lat * METERS_PER_DEGREE) / areaSize);
    const key = `${column}:${row}`;
    const area = areas.get(key) || {
      x: (column + 0.5) * areaSize,
      y: (row + 0.5) * areaSize,
      score: 0,
      count: 0,
    };
    area.score += score / 100;
    area.count += 1;
    areas.set(key, area);
  });
  return [...areas.values()];
}

/** The tightest blur allowed for each area: the first step that takes in enough leads. */
function getDetailBlurs(areas, wideBlur) {
  const steps = [];
  for (let blur = DETAIL_BLUR_METERS; blur < wideBlur; blur *= BLUR_STEP) steps.push(blur);
  // Squared distances, because this runs for every pair of areas in every lot.
  const squaredSteps = steps.map((blur) => blur ** 2);
  return areas.map(({ x, y }) => {
    const leadsAtStep = new Array(steps.length).fill(0);
    areas.forEach((area) => {
      const [dx, dy] = [x - area.x, y - area.y];
      const squaredDistance = dx * dx + dy * dy;
      let step = 0;
      while (step < steps.length && squaredSteps[step] < squaredDistance) step += 1;
      if (step < steps.length) leadsAtStep[step] += area.count;
    });
    let leads = 0;
    const first = leadsAtStep.findIndex((count) => {
      leads += count;
      return leads >= MIN_LEADS_IN_BLUR;
    });
    return first === -1 ? wideBlur : steps[first];
  });
}

/** The most heat found anywhere in the lot. Checks only the strongest areas, to stay fast. */
function getHottest(areas, blurs, strengths) {
  const strongest = strengths
    .map((strength, index) => ({ strength, ...areas[index] }))
    .sort((a, b) => b.strength - a.strength)
    .slice(0, 12);
  const heatAt = ({ x, y }) =>
    areas.reduce((sum, area, index) => {
      const spread = ((x - area.x) ** 2 + (y - area.y) ** 2) / blurs[index] ** 2;
      return spread > 1 ? sum : sum + strengths[index] * Math.exp(-4.5 * spread);
    }, 0);
  return Math.max(...strongest.map(heatAt), 1e-6);
}

/**
 * Turns a lot's leads into heat. Only merged, anonymous areas leave this function: no lead IDs,
 * positions or details.
 *
 * With real leads this has to run on the server. Anything sent to the browser can be read there,
 * however it is drawn.
 */
function getLotHeat(lot) {
  if (!lot.boundary) return [];
  if (cache.has(lot.id)) return cache.get(lot.id);
  const leads = getMockLeads(lot);
  const latitudeScale = Math.cos((lot.coordinates.lat * Math.PI) / 180);
  const metersPerLng = METERS_PER_DEGREE * latitudeScale;

  const { west, east, south, north } = getExtent(lot.boundary);
  const size = Math.sqrt((east - west) * metersPerLng * (north - south) * METERS_PER_DEGREE);
  const wideBlur = Math.max(size * WIDE_BLUR.ratio, WIDE_BLUR.minMeters);

  const areas = groupIntoAreas(leads, DETAIL_BLUR_METERS / 2, metersPerLng);
  const detailBlurs = getDetailBlurs(areas, wideBlur);
  const pixelsPerMeter = 1 / (METERS_PER_PIXEL_AT_ZOOM_0 * latitudeScale);
  // The hottest spot reflects the lot's number of leads, whatever the lot's size or the zoom.
  const target = 0.06 + 0.94 * (leads.length / MAX_LEADS) ** 0.7;

  const weights = areas.map(() => ({}));
  const densest = Math.min(...detailBlurs);
  let strengths = [];
  let scale = 1;
  let previousTightest = null;
  HEAT_ZOOMS.forEach((zoom) => {
    const sharpBlur = SHARP_BLUR_PIXELS / (pixelsPerMeter * 2 ** zoom);
    const tightest = Math.min(wideBlur, Math.max(sharpBlur, densest));
    // Nothing changes once the blur is as wide or as tight as it gets.
    if (tightest !== previousTightest) {
      const blurs = detailBlurs.map((blur) => Math.min(wideBlur, Math.max(sharpBlur, blur)));
      strengths = areas.map(
        ({ score }, index) =>
          score * Math.max(Math.sqrt(tightest / blurs[index]), FAINTEST_SCATTER),
      );
      scale = target / (getHottest(areas, blurs, strengths) * PEAK_OF_ONE_POINT);
      previousTightest = tightest;
    }
    strengths.forEach((strength, index) => {
      weights[index][`weight${zoom}`] = strength * scale;
    });
  });

  const features = areas.map((area, index) => ({
    type: 'Feature',
    properties: {
      ...weights[index],
      wideRadius: wideBlur * pixelsPerMeter,
      detailRadius: detailBlurs[index] * pixelsPerMeter,
    },
    geometry: {
      type: 'Point',
      coordinates: [area.x / metersPerLng, area.y / METERS_PER_DEGREE],
    },
  }));
  cache.set(lot.id, features);
  return features;
}

export const leadHeatFeatures = (lots) => lots.flatMap(getLotHeat);

const ZOOM_STOPS = [3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 22];
const atEachZoom = (toValue) => [
  'interpolate',
  ['exponential', 2],
  ['zoom'],
  ...ZOOM_STOPS.flatMap((zoom) => [zoom, toValue(zoom)]),
];
const pixelsAt = (radius, zoom) => ['*', ['get', radius], 2 ** zoom];

/** The worked-out weight, or the middle of the two around it. */
function weightAt(zoom) {
  const below = HEAT_ZOOMS.findLast((level) => level <= zoom) ?? HEAT_ZOOMS[0];
  const above = HEAT_ZOOMS.find((level) => level >= zoom) ?? HEAT_ZOOMS.at(-1);
  if (below === above) return ['get', `weight${below}`];
  return ['sqrt', ['*', ['get', `weight${below}`], ['get', `weight${above}`]]];
}

export const leadHeatPaint = {
  'heatmap-weight': atEachZoom((zoom) => [
    '*',
    weightAt(zoom),
    // Small lots get a bigger blur than their size when zoomed out, so each one counts for less.
    ['min', 1, ['/', pixelsAt('wideRadius', zoom), MIN_BLUR_PIXELS]],
  ]),
  'heatmap-radius': atEachZoom((zoom) => [
    'max',
    MIN_BLUR_PIXELS,
    [
      'min',
      pixelsAt('wideRadius', zoom),
      ['max', SHARP_BLUR_PIXELS, pixelsAt('detailRadius', zoom)],
    ],
  ]),
  'heatmap-color': [
    'interpolate',
    ['linear'],
    ['heatmap-density'],
    0,
    'rgba(64, 124, 255, 0)',
    ...FLAME.flat(),
  ],
  // Many lots overlap when zoomed out, so ease off there to keep yellow and orange visible.
  'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 4, 0.35, 5.5, 0.6, 8, 1],
  // Lets streets show through up close.
  'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0.85, 13, 0.7],
};

/** Opacity rather than visibility, so the heat fades in and out. */
export const hiddenHeatPaint = { ...leadHeatPaint, 'heatmap-opacity': 0 };
