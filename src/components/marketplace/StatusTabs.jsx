import { useTranslations } from 'next-intl';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMarketStats } from '@/context/MarketStatsProvider';

const TABS = ['all', 'available', 'pending', 'sold', 'resale'];

export function StatusTabs({ status, onStatusChange }) {
  const t = useTranslations('customer.dashboard.tabs');
  const { stats, loading, statuses, getStatusName } = useMarketStats();

  const { available = 0, pending = 0, sold = 0, resale = 0 } = stats || {};
  const counts = { available, pending, sold, resale, all: available + pending + sold + resale };

  return (
    <Tabs className="w-full mb-2.5 z-10" value={getStatusName(status) || 'all'}>
      <TabsList>
        {loading || !stats ? (
          <Skeleton className="w-full h-6 m-3" />
        ) : (
          TABS.map((tab) => (
            <TabsTrigger
              key={tab}
              value={tab}
              className="border-b-2 border-transparent"
              onClick={() => onStatusChange(statuses[tab])}
            >
              {t(tab)}
              <span className="flex w-1 h-1 rounded-full bg-gray-500" />
              {counts[tab]}
            </TabsTrigger>
          ))
        )}
      </TabsList>
    </Tabs>
  );
}
