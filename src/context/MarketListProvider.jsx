'use client';

import { createContext, useCallback, useContext, useEffect, useReducer } from 'react';
import isEqual from 'fast-deep-equal';
import { getMarkets } from '@/lib/api';
import { MAP_LEVELS, ROWS_PER_PAGE } from '@/lib/constants';
import { toNumberOr } from '@/lib/utils';

const MarketListContext = createContext(null);
export const useMarketList = () => useContext(MarketListContext);

const getMapLevel = ({ zipCode, state, country }) => {
  if (zipCode && state && country) return MAP_LEVELS.market;
  if (state && country) return MAP_LEVELS.state;
  return MAP_LEVELS.country;
};

/** Refreshing starts over on the country map, so drop the deep link that opened the page. */
function clearUrlOnRefresh() {
  const [page] = performance.getEntriesByType('navigation');
  if (page?.type !== 'reload' || !window.location.search) return;
  window.history.replaceState(window.history.state, '', window.location.pathname);
}

/** The view can be deep-linked, e.g. /?country=us&state=ne&status=2&minPrice=1000 */
function readStateFromUrl() {
  const {
    zipCode = '',
    state = '',
    country = 'us',
    search = '',
    searchText = '',
    status = '',
    minPrice = '',
    maxPrice = '',
    rowsPerPage = ROWS_PER_PAGE,
    pageNo = 1,
    showList = 'true',
    isSearched = '',
  } = Object.fromEntries(new URLSearchParams(window.location.search));

  return {
    mapView: {
      country: country.toLowerCase(),
      state: state.toLowerCase(),
      zipCode: zipCode.toLowerCase(),
      level: getMapLevel({ zipCode, state, country }),
      isSearched,
    },
    showList: showList === 'true',
    queryParams: {
      search,
      searchText,
      status: toNumberOr(status, ''),
      minPrice: toNumberOr(minPrice, '').toString(),
      maxPrice: toNumberOr(maxPrice, '').toString(),
    },
    pagination: {
      rowsPerPage: toNumberOr(rowsPerPage, ROWS_PER_PAGE),
      pageNo: toNumberOr(pageNo, 1),
    },
  };
}

const initState = () => ({
  result: null,
  loading: true,
  selectedMarket: null,
  selectedTop: false,
  ...readStateFromUrl(),
});

function reducer(state, action) {
  switch (action.type) {
    case 'RESET':
      return action.payload;
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_RESULT':
      return { ...state, result: action.payload };
    case 'UPDATE_SHOW_LIST':
      return { ...state, showList: action.payload };
    case 'UPDATE_QUERY_PARAMS':
      return {
        ...state,
        queryParams: { ...state.queryParams, ...action.payload },
        pagination: { ...state.pagination, pageNo: 1 },
        result: null,
      };
    case 'UPDATE_PAGINATION':
      return { ...state, pagination: { ...state.pagination, ...action.payload } };
    case 'SET_SELECTED_MARKET':
      return { ...state, ...action.payload };
    // Moves the map and/or changes filters, restarting the list from page 1.
    case 'NAVIGATE': {
      const { mapView, queryParams, ...rest } = action.payload;
      return {
        ...state,
        ...rest,
        mapView: mapView ? { ...state.mapView, ...mapView } : state.mapView,
        queryParams: { ...state.queryParams, ...queryParams },
        pagination: { ...state.pagination, pageNo: 1 },
        result: null,
      };
    }
    default:
      return state;
  }
}

export function MarketListProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    clearUrlOnRefresh();
    return initState();
  });
  const { queryParams, pagination, mapView, result, selectedMarket } = state;

  const navigate = (payload) => dispatch({ type: 'NAVIGATE', payload });

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      const params = { ...queryParams, ...pagination };
      if (mapView.state) {
        params.country = mapView.country;
        params.state = mapView.state;
      }
      const page = await getMarkets(params, { signal: controller.signal });
      if (page?.statusCode === 'canceled') return;
      dispatch({
        type: 'SET_RESULT',
        payload: {
          markets: [...(result?.markets || []), ...(page?.data?.markets || [])],
          pagination: page?.pagination,
        },
      });
      dispatch({ type: 'SET_LOADING', payload: false });
    })();

    return () => controller.abort();
    // Map moves always come with a queryParams/pagination update, which is what triggers a fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryParams, pagination]);

  useEffect(() => {
    const onPopState = () => {
      const next = initState();
      if (!isEqual(state, next)) dispatch({ type: 'RESET', payload: next });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [state]);

  const clearSearch = () =>
    navigate({
      mapView: { level: MAP_LEVELS.country, zipCode: '', state: '' },
      queryParams: { search: '', searchText: '' },
      selectedMarket: null,
    });

  const handleStatusChange = (status) =>
    navigate({
      queryParams: { status },
      selectedMarket: null,
      ...(mapView.level === MAP_LEVELS.market && {
        mapView: { level: MAP_LEVELS.state, zipCode: '' },
      }),
    });

  /** A state bubble was clicked on the country map. */
  const handleMarkerClick = ({ countryAbbr, stateAbbr, stateName }) =>
    navigate({
      mapView: {
        level: MAP_LEVELS.state,
        country: countryAbbr,
        state: stateAbbr,
        zipCode: '',
      },
      queryParams: { search: stateName, searchText: stateName },
    });

  /** A lot boundary was clicked on the map. */
  const handleMarketClick = (market) =>
    navigate({
      mapView: {
        level: MAP_LEVELS.market,
        country: market.countryAbbr,
        state: market.stateAbbr,
        zipCode: market.zipCodeNumbers?.[0],
        isSearched: '',
      },
      queryParams: { search: market.stateName, searchText: market.stateName },
      showList: true,
      selectedMarket: market,
      selectedTop: true,
    });

  const handleAddressSearch = (address) => {
    const zipCode = address.zipCode?.abbr?.toLowerCase();
    const stateAbbr = address.state?.abbr?.toLowerCase();
    const country = address.country?.abbr?.toLowerCase() || 'us';

    let nextView = { level: MAP_LEVELS.country, country, state: '', zipCode: '' };
    let search = '';
    if (zipCode && stateAbbr) {
      nextView = {
        level: MAP_LEVELS.market,
        country,
        state: stateAbbr,
        zipCode,
        isSearched: address.isSearched || 'true',
      };
      search = address.zipCode.name;
    } else if (stateAbbr) {
      nextView = { level: MAP_LEVELS.state, country, state: stateAbbr, zipCode: '' };
      search = address.state.name;
    }

    navigate({
      mapView: nextView,
      queryParams: { search: search || address.streetAddress, searchText: address.streetAddress },
    });
  };

  /** The user zoomed out far enough to leave the current map level. */
  const handleZoomOut = (level) => {
    if (level === MAP_LEVELS.country) {
      clearSearch();
    } else if (level === MAP_LEVELS.state) {
      const stateName = selectedMarket?.stateName ?? queryParams.search;
      navigate({
        mapView: { level: MAP_LEVELS.state, zipCode: '' },
        queryParams: { search: stateName, searchText: stateName },
        selectedMarket: null,
      });
    }
  };

  const loadNextPage = useCallback(() => {
    if (!result?.pagination?.nextPage) return;
    dispatch({ type: 'UPDATE_PAGINATION', payload: { pageNo: pagination.pageNo + 1 } });
  }, [result, pagination.pageNo]);

  return (
    <MarketListContext.Provider
      value={{
        ...state,
        dispatch,
        clearSearch,
        handleStatusChange,
        handleMarkerClick,
        handleMarketClick,
        handleAddressSearch,
        handleZoomOut,
        loadNextPage,
      }}
    >
      {children}
    </MarketListContext.Provider>
  );
}
