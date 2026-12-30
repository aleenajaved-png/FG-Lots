import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }) {
  return (
    <div className={cn('animate-pulse rounded-[100px] bg-skelton', className)} {...props} />
  );
}
