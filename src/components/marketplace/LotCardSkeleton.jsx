import { Skeleton } from '@/components/ui/skeleton';

const DetailSkeleton = () => (
  <li className="flex items-center gap-2 max-w-[110px]">
    <Skeleton className="h-[18px] w-6" />
    <Skeleton className="h-5 w-full" />
  </li>
);

export function LotCardSkeleton() {
  return (
    <div className="flex p-6 flex-col border-b-1 h-[206px]">
      <div className="flex justify-between items-center mb-2 max-w-[135px]">
        <Skeleton className="h-5 w-full" />
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center gap-lg mb-3">
          <Skeleton className="h-3 w-full max-w-[81px]" />
          <Skeleton className="h-3 w-full max-w-[81px]" />
        </div>
        <ul className="flex flex-col gap-3">
          <DetailSkeleton />
          <DetailSkeleton />
          <DetailSkeleton />
        </ul>
      </div>
    </div>
  );
}
