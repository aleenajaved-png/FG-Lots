import { useRef, useState } from 'react';
import { getMarketsByIds, getMarketsInBounds } from '@/lib/api';
import { NEARBY_BATCH_SIZE } from '@/lib/constants';

/** Fetches lots inside the visible area as the user pans, then adds the rest in small batches. */
export function useNearbyLots() {
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(false);
  const shownIds = useRef(new Set());
  const controller = useRef(null);

  const add = (nextLots = []) => {
    const newLots = nextLots.filter(({ id }) => !shownIds.current.has(id));
    newLots.forEach(({ id }) => shownIds.current.add(id));
    if (newLots.length) setLots((current) => [...current, ...newLots]);
  };

  const cancel = () => {
    controller.current?.abort();
    setLoading(false);
  };

  const fetchBatches = async (ids, signal) => {
    for (let start = 0; start < ids.length; start += NEARBY_BATCH_SIZE) {
      const marketIds = ids.slice(start, start + NEARBY_BATCH_SIZE);
      // Sequential on purpose: keeps the load on the API low and lots appear progressively.
      const payload = await getMarketsByIds(marketIds, { signal });
      if (signal.aborted) return;
      add(payload?.data?.markets);
    }
  };

  const fetch = async (bounds, excludedIds) => {
    cancel();
    controller.current = new AbortController();
    const { signal } = controller.current;
    setLoading(true);

    const marketIds = [...excludedIds, ...shownIds.current];
    const payload = await getMarketsInBounds(bounds, marketIds, { signal });
    if (signal.aborted) return;

    add(payload?.data?.markets);
    setLoading(false);
    fetchBatches(payload?.data?.remainingIds || [], signal);
  };

  const reset = () => {
    shownIds.current.clear();
    setLots([]);
  };

  return { lots, loading, fetch, cancel, reset };
}
