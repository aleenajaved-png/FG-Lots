export const STATUS_COLORS = {
  available: '#146DFF',
  pending: '#FF7B05',
  sold: '#B2B6BC',
  resale: '#9333EA',
};

/** Under the heat map available lots are grey, so the only blue on them is the heat itself. */
const UNDER_HEAT = {
  fill: { available: '#E1E3E7', pending: '#FFDDBD', sold: '#C3C7CD', resale: '#E6D3F9' },
  active: { available: '#C6CAD0', pending: '#FFC48F', sold: '#A9AEB6', resale: '#D2B0F3' },
  line: { available: '#7C838D', pending: '#FF7B05', sold: '#7C838D', resale: '#9333EA' },
};

const byStatus = (colors) => [
  'match',
  ['get', 'status'],
  ...Object.entries(colors).flat(),
  colors.sold,
];

const FILL_COLOR = byStatus(STATUS_COLORS);

/** Whole-lot boundaries (state view and nearby lots), fainter under the lead heat map. */
export function lotPaint(hoveredLotId = null, underHeat = false) {
  const whenHovered = (yes, no) => ['case', ['==', ['get', 'lotId'], hoveredLotId], yes, no];
  if (underHeat) {
    return {
      fill: {
        'fill-color': whenHovered(byStatus(UNDER_HEAT.active), byStatus(UNDER_HEAT.fill)),
        'fill-opacity': 0.65,
      },
      line: {
        'line-color': byStatus(UNDER_HEAT.line),
        'line-width': whenHovered(1.5, 0.6),
        // Fainter when zoomed out, where packed city boundaries would hide the heat.
        'line-opacity': [
          'interpolate',
          ['linear'],
          ['zoom'],
          5,
          whenHovered(1, 0.3),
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
      fill: {
        'fill-color': whenSelected(byStatus(UNDER_HEAT.active), byStatus(UNDER_HEAT.fill)),
        'fill-opacity': 0.65,
      },
      line: { 'line-color': byStatus(UNDER_HEAT.line), 'line-width': whenSelected(2.5, 2) },
    };
  }
  return {
    fill: { 'fill-color': FILL_COLOR, 'fill-opacity': whenSelected(0.9, 0.7) },
    line: { 'line-color': 'white', 'line-width': whenSelected(2, 0.6) },
  };
}
