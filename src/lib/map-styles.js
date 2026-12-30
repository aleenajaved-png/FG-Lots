export const STATUS_COLORS = {
  available: '#146DFF',
  pending: '#FF7B05',
  sold: '#B2B6BC',
  resale: '#9333EA',
};

const FILL_COLOR = [
  'match',
  ['get', 'status'],
  ...Object.entries(STATUS_COLORS).flat(),
  STATUS_COLORS.sold,
];

/** Whole-lot boundaries (state view and nearby lots), fainter under the lead heat map. */
export function lotPaint(hoveredLotId = null, underHeat = false) {
  const whenHovered = (yes, no) => ['case', ['==', ['get', 'lotId'], hoveredLotId], yes, no];
  if (underHeat) {
    return {
      fill: { 'fill-color': FILL_COLOR, 'fill-opacity': whenHovered(0.3, 0.12) },
      line: {
        'line-color': FILL_COLOR,
        'line-width': whenHovered(1.5, 0.6),
        // Fainter when zoomed out, where packed city boundaries would hide the heat.
        'line-opacity': [
          'interpolate',
          ['linear'],
          ['zoom'],
          5,
          whenHovered(1, 0.15),
          8,
          whenHovered(1, 0.6),
        ],
      },
    };
  }
  return {
    fill: { 'fill-color': FILL_COLOR, 'fill-opacity': whenHovered(0.7, 0.5) },
    line: { 'line-color': 'white', 'line-width': whenHovered(0.7, 1) },
  };
}

/** The individual zip codes of the selected lot. */
export function zipCodePaint(selectedCode = '', underHeat = false) {
  const whenSelected = (yes, no) => [
    'case',
    ['==', ['downcase', ['get', 'code']], selectedCode.toLowerCase()],
    yes,
    no,
  ];
  if (underHeat) {
    return {
      fill: { 'fill-color': FILL_COLOR, 'fill-opacity': whenSelected(0.25, 0.2) },
      line: { 'line-color': FILL_COLOR, 'line-width': whenSelected(2.5, 2) },
    };
  }
  return {
    fill: { 'fill-color': FILL_COLOR, 'fill-opacity': whenSelected(0.9, 0.7) },
    line: { 'line-color': 'white', 'line-width': whenSelected(2, 0.6) },
  };
}
