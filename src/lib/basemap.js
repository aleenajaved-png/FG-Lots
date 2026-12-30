import { registerLandcoverTiles } from './landcover-tiles';

/**
 * Background map: free OpenFreeMap tiles (no key needed), coloured to match the live site.
 * Style reference: https://maplibre.org/maplibre-style-spec
 */
const COLORS = {
  land: '#f6f0e4',
  vegetation: '#bdf0da',
  forest: '#9fe0c4',
  park: '#a8e6c8',
  ice: '#ffffff',
  urban: '#e9e9ea',
  water: '#85d1e4',
  waterLabel: '#2f7f96',
  motorway: '#8fa3cf',
  road: '#a9b8d8',
  minorRoad: '#dfe3ec',
  countryBorder: '#4a4a4a',
  stateBorder: '#8b8f92',
  label: '#1f1f1f',
  stateLabel: '#5b6468',
  halo: '#ffffff',
};

registerLandcoverTiles(COLORS);

const VECTOR = { source: 'openmaptiles' };
const NAME = ['coalesce', ['get', 'name_en'], ['get', 'name']];
const HALO = { 'text-halo-color': COLORS.halo, 'text-halo-width': 1.2 };
const byZoom = (...stops) => ['interpolate', ['linear'], ['zoom'], ...stops];
const CITY_RANK = ['step', ['zoom'], 3, 4, 5, 5, 7, 7, 30];
const isClass = (...classes) => ['match', ['get', 'class'], classes, true, false];

const fill = (id, sourceLayer, color, rest = {}) => ({
  id,
  type: 'fill',
  ...VECTOR,
  'source-layer': sourceLayer,
  paint: { 'fill-color': color, 'fill-antialias': false },
  ...rest,
});

const road = (id, classes, color, minzoom, width) => ({
  id,
  type: 'line',
  ...VECTOR,
  'source-layer': 'transportation',
  minzoom,
  filter: isClass(...classes),
  layout: { 'line-cap': 'round', 'line-join': 'round' },
  paint: { 'line-color': color, 'line-width': width },
});

const place = (id, filter, { minzoom = 0, maxzoom = 24, layout, paint }) => ({
  id,
  type: 'symbol',
  ...VECTOR,
  'source-layer': 'place',
  minzoom,
  maxzoom,
  filter,
  layout: { 'text-field': NAME, 'text-max-width': 8, ...layout },
  paint: { 'text-color': COLORS.label, ...HALO, ...paint },
});

export const basemapStyle = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sprite: 'https://tiles.openfreemap.org/sprites/ofm_f384/ofm',
  sources: {
    openmaptiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
    landcover: {
      type: 'raster',
      tiles: ['landcover://{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 6,
    },
  },
  layers: [
    { id: 'land', type: 'background', paint: { 'background-color': COLORS.land } },
    {
      id: 'landcover',
      type: 'raster',
      source: 'landcover',
      maxzoom: 8,
      paint: {
        'raster-opacity': byZoom(6, 1, 8, 0),
      },
    },
    fill('vegetation', 'landcover', COLORS.vegetation, { filter: isClass('grass', 'wetland') }),
    fill('forest', 'landcover', COLORS.forest, { filter: isClass('wood') }),
    fill('park', 'park', COLORS.park, {
      paint: { 'fill-color': COLORS.park, 'fill-opacity': byZoom(4, 0.5, 7, 0.8) },
    }),
    fill('ice', 'landcover', COLORS.ice, { filter: isClass('ice') }),
    fill('urban', 'landuse', COLORS.urban, {
      filter: isClass('residential', 'suburb', 'neighbourhood'),
      paint: { 'fill-color': COLORS.urban, 'fill-opacity': 0.7 },
    }),
    {
      id: 'river',
      type: 'line',
      ...VECTOR,
      'source-layer': 'waterway',
      filter: isClass('river'),
      paint: { 'line-color': COLORS.water, 'line-width': byZoom(6, 0.6, 12, 2) },
    },
    fill('water', 'water', COLORS.water, { paint: { 'fill-color': COLORS.water } }),
    road('road-minor', ['minor', 'tertiary'], COLORS.minorRoad, 11, byZoom(11, 0.5, 16, 6)),
    road('road-main', ['primary', 'secondary'], COLORS.road, 8, byZoom(8, 0.5, 16, 8)),
    road('road-trunk', ['trunk'], COLORS.road, 5, byZoom(5, 0.4, 8, 1, 16, 9)),
    road('road-motorway', ['motorway'], COLORS.motorway, 5, byZoom(5, 0.6, 8, 1.6, 16, 12)),
    {
      id: 'border-state',
      type: 'line',
      ...VECTOR,
      'source-layer': 'boundary',
      filter: ['all', ['==', ['get', 'admin_level'], 4], ['!=', ['get', 'maritime'], 1]],
      paint: { 'line-color': COLORS.stateBorder, 'line-dasharray': [3, 2], 'line-width': 0.8 },
    },
    {
      id: 'border-country',
      type: 'line',
      ...VECTOR,
      'source-layer': 'boundary',
      filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
      paint: { 'line-color': COLORS.countryBorder, 'line-width': byZoom(3, 0.8, 8, 1.4) },
    },
    {
      id: 'label-water',
      type: 'symbol',
      ...VECTOR,
      'source-layer': 'water_name',
      filter: ['==', ['geometry-type'], 'Point'],
      layout: {
        'text-field': NAME,
        'text-font': ['Noto Sans Italic'],
        'text-size': 11,
        'text-max-width': 6,
      },
      paint: { 'text-color': COLORS.waterLabel },
    },
    {
      id: 'shield-interstate',
      type: 'symbol',
      ...VECTOR,
      'source-layer': 'transportation_name',
      minzoom: 6,
      filter: ['all', ['==', ['get', 'network'], 'us-interstate'], ['<=', ['get', 'ref_length'], 6]],
      layout: {
        'icon-image': ['concat', 'us-interstate_', ['get', 'ref_length']],
        'icon-rotation-alignment': 'viewport',
        'symbol-placement': 'line',
        'symbol-spacing': 400,
        'text-field': ['to-string', ['get', 'ref']],
        'text-font': ['Noto Sans Regular'],
        'text-rotation-alignment': 'viewport',
        'text-size': 9,
      },
    },
    place('label-town', isClass('town'), {
      minzoom: 6,
      layout: { 'text-font': ['Noto Sans Regular'], 'text-size': byZoom(6, 10, 12, 14) },
    }),
    place('label-state', isClass('state', 'province'), {
      minzoom: 3,
      maxzoom: 8,
      layout: {
        'text-font': ['Noto Sans Regular'],
        'text-size': byZoom(3, 9, 7, 14),
        'text-letter-spacing': 0.08,
        'text-transform': 'uppercase',
      },
      paint: { 'text-color': COLORS.stateLabel },
    }),
    // Only the biggest cities until you zoom in.
    place('label-city', ['all', isClass('city'), ['<=', ['get', 'rank'], CITY_RANK]], {
      minzoom: 3,
      layout: {
        'icon-image': ['step', ['zoom'], 'circle_11_black', 9, ''],
        'icon-size': 0.35,
        'text-anchor': 'left',
        'text-offset': [0.5, 0],
        'text-font': ['Noto Sans Regular'],
        'text-size': byZoom(3, 11, 7, 12, 11, 17),
      },
    }),
    place('label-country', isClass('country'), {
      maxzoom: 8,
      layout: { 'text-font': ['Noto Sans Bold'], 'text-size': byZoom(1, 9, 3, 13, 6, 17) },
    }),
  ],
};
