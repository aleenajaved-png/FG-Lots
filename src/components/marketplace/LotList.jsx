import { useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { EmptyListIllustration } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useDebouncedCallback } from '@/hooks/useDebouncedCallback';
import { LotCard } from './LotCard';
import { LotCardSkeleton } from './LotCardSkeleton';

export function LotList({
  className,
  lots,
  loading,
  pageNo,
  highlightedLot,
  highlightedFirst,
  selectedLots,
  onNextPage,
  onLotClick,
  onLotSelect,
  onCancelSelection,
  onSubmitInterest,
}) {
  const t = useTranslations();

  // The lot opened from the map or search is pinned to the top of the list.
  const orderedLots = useMemo(() => {
    const list = lots || [];
    if (!highlightedFirst || !highlightedLot) return list;
    return [highlightedLot, ...list.filter(({ id }) => id !== highlightedLot.id)];
  }, [lots, highlightedLot, highlightedFirst]);

  const selectedIds = useMemo(() => new Set(selectedLots.map(({ id }) => id)), [selectedLots]);

  const handleScroll = useDebouncedCallback(({ target }) => {
    const remaining = Math.floor(target.scrollHeight - target.scrollTop);
    if (remaining <= Math.floor(target.clientHeight + 10)) onNextPage();
  }, 300);

  if (loading && pageNo === 1) {
    return (
      <div className="overflow-auto">
        <LotCardSkeleton />
        <LotCardSkeleton />
        <LotCardSkeleton />
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${className}`}>
      <div
        className="flex-1 min-h-0 overflow-y-auto relative md:px-6 md:pb-6"
        onScroll={handleScroll}
      >
        {orderedLots.length ? (
          orderedLots.map((lot) => (
            <LotCard
              key={lot.id}
              lot={lot}
              highlighted={highlightedLot?.id === lot.id}
              selected={selectedIds.has(lot.id)}
              onClick={onLotClick}
              onSelect={onLotSelect}
            />
          ))
        ) : (
          <div className="text-center w-full p-6 flex flex-col justify-center items-center h-full">
            <EmptyListIllustration />
            {t('customer.dashboard.noResult')}
            <span className="text-gray-500 text-sm pt-1">
              {t('customer.dashboard.noResultDescription')}
            </span>
          </div>
        )}
        {loading && pageNo !== 1 && (
          <div className="sticky left-0 right-0 bottom-3 w-11 h-11 rounded-lg mx-auto bg-white text-gray-900 flex justify-center items-center gap-2 shadow-mapDo">
            <Loader2 size={24} className="animate-spin text-gray-800 shadow-lg" />
          </div>
        )}
      </div>
      {selectedLots.length > 0 && (
        <div className="shrink-0 z-20 flex items-center justify-between gap-3 bg-white border-t border-gray-100 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] md:mx-6">
          <span className="signal-text-s text-gray-500 whitespace-nowrap">
            {t('customer.dashboard.selected', { count: selectedLots.length })}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="iconbtn"
              className="xsm:text-sm"
              onClick={onCancelSelection}
            >
              {t('button.cancel')}
            </Button>
            <Button size="iconbtn" className="xsm:text-sm" onClick={onSubmitInterest}>
              {t('button.submitExpressionInterest')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
