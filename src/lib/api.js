import queryString from 'query-string';
import { site } from './site';

const BASE_URL = '/lots-api';
export const CANCELED = { statusCode: 'canceled' };

const stringify = (params) => queryString.stringify(params, { skipEmptyString: true });

/** Resolves to the API payload, `CANCELED` when aborted, or null on failure. */
async function request(path, { body, method = body ? 'POST' : 'GET', signal } = {}) {
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      signal,
      headers: {
        tenantName: site.tenantName,
        'is-public': 'true',
        ...(body && { 'Content-Type': 'application/json' }),
      },
      body: body && JSON.stringify(body),
    });
    if (!response.ok) throw new Error(`Request failed with status code ${response.status}`);
    const payload = await response.json();
    return payload.statusCode === 200 ? payload : null;
  } catch (error) {
    if (error.name === 'AbortError') return CANCELED;
    console.error(error.message);
    return null;
  }
}

// Lots ("markets" in the API)
export const getMarkets = (params, options) =>
  request(`/public/markets?${stringify(params)}`, options);

export const getMarketStats = (params) =>
  request(`/markets/stats?${queryString.stringify({ ...params, isPublic: true })}`);

export const getMarketStatuses = () => request('/markets/statuses');

export const getSuggestions = (search) =>
  request(`/markets/suggestions?${stringify({ search, isPublic: true })}`);

export const getNearbyMarkets = (id) => request(`/public/markets/${id}/nearby_markets`);

export async function getAddress(placeId) {
  const payload = await request(`/public/markets/address?${stringify({ placeId })}`);
  return payload?.data?.address?.results?.[0] || null;
}

// Map
export const getStateCounts = (params, options) =>
  request(`/maps/counts?${queryString.stringify(params)}`, options);

export const getMapArea = ({ country, state, zipCode }, params, options) =>
  request(`/maps/${[country, state, zipCode].filter(Boolean).join('/')}?${stringify(params)}`, options);

export const getMarketsInBounds = (boundingBox, marketIds, options) =>
  request('/public/markets/nearby_by_point', { ...options, body: { ...boundingBox, marketIds } });

export const getMarketsByIds = (marketIds, options) =>
  request('/public/markets/by_ids', { ...options, body: { marketIds } });

// Interest form
export const invalidateInterestCache = () =>
  request('/interest_submissions/invalidate_cache', { body: {} });
