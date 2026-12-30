import { useTranslations } from 'next-intl';
import { formatDate, formatNumber } from '@/lib/utils';

export function PriceHistory({ history }) {
  const t = useTranslations('interestForm');
  return (
    <div className="flex flex-col gap-3 border-t-1 border-custom-gray-border pt-3">
      <h4 className="signal-text-l text-black">{t('PriceHistory')}</h4>
      {history.length > 0 ? (
        <div className="max-h-[300px] hover-scrollbar overflow-y-auto flex flex-col gap-3 pr-1">
          {history.map(({ date, soldPrice }, index) => (
            <div key={index} className="signal-text-s flex gap-[18px]">
              <span className="flex gap-2 text-gray-700 w-full max-w-[202px]">
                {formatDate(date)}
              </span>
              <span className="text-gray-700">${formatNumber(soldPrice)}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-700 signal-text-s">{t('NoPriceHistoryAvailable')}</p>
      )}
    </div>
  );
}
