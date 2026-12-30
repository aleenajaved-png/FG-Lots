'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getMarketStats, getMarketStatuses } from '@/lib/api';
import { DEFAULT_STATUSES } from '@/lib/constants';
import { useMarketList } from './MarketListProvider';

const MarketStatsContext = createContext(null);
export const useMarketStats = () => useContext(MarketStatsContext);

export function MarketStatsProvider({ children }) {
  const { queryParams, mapView } = useMarketList();
  const [stats, setStats] = useState();
  const [loading, setLoading] = useState(false);
  const [statuses, setStatuses] = useState(DEFAULT_STATUSES);

  useEffect(() => {
    getMarketStatuses().then((payload) => setStatuses(payload?.data?.statuses || DEFAULT_STATUSES));
  }, []);

  useEffect(() => {
    let stale = false;
    (async () => {
      setLoading(true);
      const params = { ...queryParams };
      if (mapView.state) {
        params.country = mapView.country;
        params.state = mapView.state;
      }
      const payload = await getMarketStats(params);
      if (stale) return;
      setStats(payload?.data?.stats || {});
      setLoading(false);
    })();
    return () => {
      stale = true;
    };
    // Counts cover every status, so switching tabs must not refetch them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryParams.search, queryParams.minPrice, queryParams.maxPrice]);

  const getStatusName = (value) => Object.keys(statuses).find((name) => statuses[name] === value);

  return (
    <MarketStatsContext.Provider value={{ stats, loading, statuses, getStatusName }}>
      {children}
    </MarketStatsContext.Provider>
  );
}
