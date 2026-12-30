import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

const CARD_GAP = 16;

function CarouselCard({ children, ...props }) {
  return (
    <div
      className="rounded-lg border bg-white text-gray-950 shadow-sm min-w-72 carousel-card border-gray-50"
      {...props}
    >
      {children}
    </div>
  );
}

const CardSkeleton = () => (
  <CarouselCard>
    <div className="p-4 space-y-3">
      <div className="flex justify-between items-center">
        <Skeleton className="h-5 w-[100px]" />
        <Skeleton className="h-5 w-[60px] rounded-full" />
      </div>
      <Skeleton className="h-4 w-[180px]" />
    </div>
  </CarouselCard>
);

export function NearbyLots({ title, lots, loading, onLotClick }) {
  const t = useTranslations();
  const trackRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    const track = trackRef.current;
    const update = () => {
      setCanScrollLeft(track.scrollLeft > 0);
      setCanScrollRight(track.scrollLeft + track.offsetWidth < track.scrollWidth);
    };
    update();
    track.addEventListener('scroll', update);
    return () => track.removeEventListener('scroll', update);
  }, [lots]);

  const scroll = (direction) => {
    const track = trackRef.current;
    const card = track.querySelector('.carousel-card');
    const step = card ? card.offsetWidth + CARD_GAP : 300;
    const left = Math.floor((track.scrollLeft + direction * step) / step) * step;
    track.scrollTo({ left, behavior: 'smooth' });
  };

  const arrowClass = 'rounded-full w-7 h-7 bg-white border border-gray-50 p-1';

  return (
    <div className="flex flex-col space-y-4 cursor-pointer">
      <div className="flex justify-between items-center">
        <h6>{title}</h6>
        <div className="flex space-x-2">
          <Button
            variant="ghost"
            size="icon"
            className={arrowClass}
            disabled={!canScrollLeft}
            onClick={() => scroll(-1)}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={arrowClass}
            disabled={!canScrollRight}
            onClick={() => scroll(1)}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </div>
      <div
        ref={trackRef}
        className="flex space-x-4 overflow-x-auto no-scrollbar scroll-smooth pr-1"
      >
        {loading && [0, 1, 2].map((key) => <CardSkeleton key={key} />)}
        {!loading && !lots.length && (
          <div className="w-full flex items-center justify-center py-10 text-gray-500 text-sm">
            {t('noDataAvailable')}
          </div>
        )}
        {!loading &&
          lots.map((lot) => (
            <CarouselCard key={lot.id} onClick={() => onLotClick(lot)}>
              <div className="p-4 pb-6">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Lot {lot.name}</span>
                  <StatusBadge status={lot.status} />
                </div>
              </div>
            </CarouselCard>
          ))}
      </div>
    </div>
  );
}
