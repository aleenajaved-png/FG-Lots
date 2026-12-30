import { useCallback, useEffect, useRef } from 'react';

/** Always calls the latest version of `callback`, `delay` ms after the last invocation. */
export function useDebouncedCallback(callback, delay) {
  const timer = useRef(null);
  const latest = useRef(callback);

  useEffect(() => {
    latest.current = callback;
  }, [callback]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return useCallback(
    (...args) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => latest.current(...args), delay);
    },
    [delay],
  );
}
