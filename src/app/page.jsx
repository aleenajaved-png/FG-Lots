'use client';

import dynamic from 'next/dynamic';

// The initial state is read from the URL and the map needs `window`, so this renders client-side only.
const MarketplacePage = dynamic(() => import('@/components/marketplace/MarketplacePage'), {
  ssr: false,
});

export default function Page() {
  return <MarketplacePage />;
}
