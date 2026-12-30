export const STEPS_ACKNOWLEDGED_KEY = 'franchiseStepsAcknowledged';

export const DEFAULT_STATUSES = { available: 0, pending: 1, sold: 2, resale: 3 };
export const ROWS_PER_PAGE = 30;
export const VISIBLE_ZIP_CODES = 10;

/**
 * a: the lead heat map shows as soon as a state is open.
 * b: a state first shows its lots in their status colours, and the heat map comes on zooming in.
 */
export const LAYOUTS = { a: 'a', b: 'b' };

export const MAP_LEVELS = { country: 'country', state: 'state', market: 'market' };
export const MAP_CENTER = { lat: 39.8097343, lng: -98.5556199 };
export const MAP_ZOOM = { default: 3, country: 3, state: 7, market: 8 };
export const NEARBY_BATCH_SIZE = 5;

export const STATUS_DOT_CLASS = {
  available: 'bg-[#6780BD]',
  pending: 'bg-[#F5C08C]',
  sold: 'bg-[#B3B6BB]',
  resale: 'bg-[#C4B5FD]',
};
