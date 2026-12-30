import { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-white transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'bg-primary-900 flex items-center justify-center hover:opacity-90 signal-text-s-500 text-white',
        secondary:
          'bg-gray-50 border-1 border-gray-50 text-gray-900 hover:bg-gray-50/70 outline-none',
        outlineNoBorder: 'bg-white',
        ghost: 'hover:bg-gray-100 hover:text-gray-900',
        link: 'text-gray-900 underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        lg: 'px-6 py-2.5',
        iconbtn: 'py-2 px-3.5',
        icon: 'h-10 w-10',
        icon_no_padding: 'p-0',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
);

export const Button = forwardRef(function Button(
  { className, variant, size, asChild = false, ...props },
  ref,
) {
  const Component = asChild ? Slot : 'button';
  return (
    <Component ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
  );
});
