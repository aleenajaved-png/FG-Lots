import { getExtent } from './geometry';
import { MAX_LEADS, getMockLeads } from './mock-leads';

/** Flame colours by heat, from 0 (few leads) to 1 (many): blue edge, yellow, orange, red core. */
const FLAME = [
  [0.08, 'rgba(64, 124, 255, 0.4)'],
  [0.17, 'rgba(74, 178, 255, 0.65)'],
  [0.25, '#fff0a0'], // Pale step, so blue doesn't turn green on its way to yellow.
  [0.36, '#ffd91a'],
  [0.55, '#ff9412'],
  [0.77, '#f8451a'],
  [1, '#cf0f0f'],
];

export const FLAME_GRADIENT = `linear-gradient(to right, ${FLAME.map(
  ([heat, color]) => `${color} ${heat * 100}%`,
).join(', ')})`;

const METERS_PER_DEGREE = 111320;
const METERS_PER_PIXEL_AT_ZOOM_0 = 78271.5;
/** How far each lead is smeared, relative to its lot, and never less than this many meters. */
const BLUR_RATIO = 0.27;
const MIN_BLUR_METERS = 500;
/** Smallest blur on screen, so lots never shrink to dots when zoomed out. */
const MIN_BLUR_PIXELS = 16;
/** MapLibre's heat value at the centre of a single point of weight 1. */
const PEAK_OF_ONE_POINT = 0.3989;

const cache = new Map();

/**
 * Turns a lot's leads into heat. Only blurred, anonymous points leave this function: no lead IDs or
 * details. The blur is a fixed distance on the ground, so zooming in never singles out a lead.
 *
 * With real leads this has to run on the server. Anything sent to the browser can be read there,
 * however it is drawn.
 */
function getLotHeat(lot) {
  if (!lot.boundary) return [];
  if (cache.has(lot.id)) return cache.get(lot.id);
  const leads = getMockLeads(lot);
  const metersPerLng = METERS_PER_DEGREE * Math.cos((lot.coordinates.lat * Math.PI) / 180);
  const points = leads.map(({ lng, lat, score }) => ({
    x: lng * metersPerLng,
    y: lat * METERS_PER_DEGREE,
    score: score / 100,
  }));

  const { west, east, south, north } = getExtent(lot.boundary);
  const size = Math.sqrt((east - west) * metersPerLng * (north - south) * METERS_PER_DEGREE);
  const blur = Math.max(size * BLUR_RATIO, MIN_BLUR_METERS);

  // Scale so the hottest spot reflects the lot's number of leads, whatever the lot's size.
  const heatAt = ({ x, y }) =>
    points.reduce(
      (sum, point) =>
        sum + point.score * Math.exp((-4.5 * ((x - point.x) ** 2 + (y - point.y) ** 2)) / blur ** 2),
      0,
    );
  const hottest = Math.max(...points.map(heatAt), 1e-6);
  const target = 0.12 + 0.88 * (leads.length / MAX_LEADS) ** 0.7;
  const scale = target / (hottest * PEAK_OF_ONE_POINT);
  const radius =
    blur / (METERS_PER_PIXEL_AT_ZOOM_0 * Math.cos((lot.coordinates.lat * Math.PI) / 180));

  const features = leads.map(({ lng, lat }, index) => ({
    type: 'Feature',
    properties: { weight: points[index].score * scale, radius },
    geometry: { type: 'Point', coordinates: [lng, lat] },
  }));
  cache.set(lot.id, features);
  return features;
}

export const leadHeatFeatures = (lots) => lots.flatMap(getLotHeat);

const ZOOM_STOPS = [3, 5, 6, 7, 8, 9, 10, 11, 13, 15, 22];
const atEachZoom = (toValue) => [
  'interpolate',
  ['exponential', 2],
  ['zoom'],
  ...ZOOM_STOPS.flatMap((zoom) => [zoom, toValue(['*', ['get', 'radius'], 2 ** zoom])]),
];

export const leadHeatPaint = {
  // Small lots get a bigger blur than their size when zoomed out, so each one counts for less.
  'heatmap-weight': atEachZoom((radius) => [
    '*',
    ['get', 'weight'],
    ['min', 1, ['/', radius, MIN_BLUR_PIXELS]],
  ]),
  'heatmap-radius': atEachZoom((radius) => ['max', MIN_BLUR_PIXELS, radius]),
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
  'heatmap-opacity': 0.85,
};
