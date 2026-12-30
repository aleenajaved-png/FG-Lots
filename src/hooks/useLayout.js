import { useState } from 'react';
import { LAYOUTS } from '@/lib/constants';

/** The chosen layout, kept in the URL (/?layout=b) so either one can be shared as a link. */
export function useLayout() {
  const [layout, setLayout] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('layout');
    return Object.values(LAYOUTS).includes(requested) ? requested : LAYOUTS.a;
  });

  const changeLayout = (next) => {
    const url = new URL(window.location.href);
    url.searchParams.set('layout', next);
    window.history.replaceState(window.history.state, '', url);
    setLayout(next);
  };

  return [layout, changeLayout];
}
