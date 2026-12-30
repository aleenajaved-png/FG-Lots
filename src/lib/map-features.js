/** Turns API lots and zip codes into the GeoJSON the map draws. */
export const toCollection = (features) => ({ type: 'FeatureCollection', features });

/** `nearby` marks lots that were added while panning rather than loaded with the state. */
export const lotFeatures = (lots, nearby) =>
  lots
    .filter(({ boundary }) => boundary)
    .map(({ id, status, boundary }) => ({
      type: 'Feature',
      properties: { lotId: id, status, nearby },
      geometry: boundary,
    }));

export const zipCodeFeatures = (lot) =>
  (lot?.zipCodes || [])
    .filter(({ jsonBoundary }) => jsonBoundary)
    .map(({ code, jsonBoundary }) => ({
      type: 'Feature',
      properties: { lotId: lot.id, status: lot.status, code },
      geometry: jsonBoundary,
    }));
