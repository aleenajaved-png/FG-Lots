import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export const Input = forwardRef(function Input(
  { label, icon, iconEnd, className, type = 'text', ...props },
  ref,
) {
  return (
    <div className="flex flex-col gap-xsm relative">
      {label && <label className="signal-text-xxs text-black">{label}</label>}
      <div className="relative flex items-center">
        {icon && <span className="absolute left-3 flex justify-center items-center">{icon}</span>}
        <input
          ref={ref}
          type={type}
          className={cn(
            'h-10 flex w-full border-1 border-gray-100 text-black bg-white input-text placeholder:text-gray-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50',
            icon && '!pl-[35px]',
            iconEnd && '!pr-[35px]',
            className,
          )}
          {...props}
        />
        {iconEnd && (
          <span className="absolute right-3 flex justify-center items-center pointer-events-none [&>*]:pointer-events-auto">
            {iconEnd}
          </span>
        )}
      </div>
    </div>
  );
});
