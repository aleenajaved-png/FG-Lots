import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva('flex justify-center items-center', {
  variants: {
    variant: {
      primary: 'bg-primary-50 text-primary-500 signal-text-s',
      secondary: 'bg-gray-50 text-gray-700',
    },
  },
  defaultVariants: { variant: 'primary' },
});

export function Badge({ className, variant, ...props }) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export function StatusBadge({ status }) {
  return <Badge className={`px-md py-xxsm capitalize signal-text-xxs ${status}`}>{status}</Badge>;
}
