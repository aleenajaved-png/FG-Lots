import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ChevronDownIcon, CrossIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { formatNumber } from '@/lib/utils';

const MAX_DIGITS = 25;

export function PriceFilter({ queryParams, onUpdate }) {
  const t = useTranslations();
  const [min, setMin] = useState(queryParams.minPrice ?? '');
  const [max, setMax] = useState(queryParams.maxPrice ?? '');
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const errorTimer = useRef(null);

  const isActive = Boolean(queryParams.minPrice || queryParams.maxPrice);

  useEffect(() => {
    setMin(queryParams.minPrice ?? '');
    setMax(queryParams.maxPrice ?? '');
  }, [queryParams.minPrice, queryParams.maxPrice]);

  useEffect(() => () => clearTimeout(errorTimer.current), []);

  const handleInput = (setValue) => (event) => {
    const digits = event.target.value.replace(/\D/g, '');
    if (digits.length <= MAX_DIGITS) setValue(digits);
  };

  const handleRemove = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (isActive) onUpdate({ ...queryParams, minPrice: '', maxPrice: '' });
    setMin('');
    setMax('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (max && Number(min) >= Number(max)) {
      setError(t('popover.error'));
      clearTimeout(errorTimer.current);
      errorTimer.current = setTimeout(() => setError(''), 4000);
      return;
    }
    onUpdate({ ...queryParams, minPrice: min, maxPrice: max });
    setOpen(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) return;
        setOpen(false);
        setMin('');
        setMax('');
      }}
    >
      <PopoverTrigger
        className={`border-1 min-w-[115px] min-h-[42px] border-gray-100 py-sm px-lg flex justify-between items-center gap-1 signal-text-s whitespace-nowrap ${
          isActive ? 'bg-primary-900 text-white' : 'bg-white'
        } xsm:px-2 xsm:gap-1 xsm:min-w-[120px]`}
        onClick={() => setOpen(true)}
      >
        <div className="leading-[17px]">{t('popover.price')} ($)</div>
        {isActive ? (
          <CrossIcon className="text-white" onClick={handleRemove} />
        ) : (
          <ChevronDownIcon className="text-black" />
        )}
      </PopoverTrigger>
      <PopoverContent>
        <form onSubmit={handleSubmit}>
          <h4 className="signal-text-l text-black mb-3.5 xsm:hidden">{t('popover.priceRange')} </h4>
          <div className="flex gap-1.5 items-center">
            <Input
              name="minPrice"
              placeholder="$00"
              label={t('popover.min')}
              className="px-3.5 py-sm rounded-sm"
              value={formatNumber(min)}
              onChange={handleInput(setMin)}
            />
            <span className="mt-4 w-2 min-w-2 h-[1px] bg-black" />
            <Input
              name="maxPrice"
              placeholder="$00"
              label={t('popover.max')}
              className="px-3.5 py-sm rounded-sm"
              value={formatNumber(max)}
              onChange={handleInput(setMax)}
            />
          </div>
          {error && <p className="text-xs text-red-500 py-2">{error}</p>}
          <div className="flex xsm:flex-row-reverse flex-col xsm:gap-1">
            <Button size="lg" type="submit" className="w-full mt-4" disabled={!min && !max}>
              {t('button.apply')}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              type="button"
              className="w-full mt-4"
              disabled={!min && !max}
              onClick={handleRemove}
            >
              Remove
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
