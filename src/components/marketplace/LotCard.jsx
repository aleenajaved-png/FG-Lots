import { useTranslations } from 'next-intl';
import { CalendarIcon, PinIcon, PopulationIcon, RangeIcon } from '@/components/icons';
import { StatusBadge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { site } from '@/lib/site';
import { formatDate, formatNumber } from '@/lib/utils';

const HIGHLIGHT_BORDER = {
  available: 'border-primary-900',
  pending: 'border-secondary-400',
  sold: 'border-gray-400',
  resale: 'border-purple-400',
};

function Detail({ icon: Icon, children }) {
  return (
    <li className="flex items-center gap-2">
      <Icon />
      <span className="signal-text-s text-gray-700">{children}</span>
    </li>
  );
}

export function LotCard({ lot, highlighted, selected, onClick, onSelect }) {
  const t = useTranslations();
  const lastSale = lot.purchaseHistory?.[0];

  return (
    <div
      className={`flex p-6 flex-col group cursor-pointer hover:bg-gray-50 border-b-1 border-b-gray-50 ${
        highlighted ? `pb-10 border-r-4 ${HIGHLIGHT_BORDER[lot.status]}` : ''
      } xsm:px-2 xsm:pt-4 xsm:pb-5`}
      onClick={() => onClick(lot)}
    >
      <div className="flex justify-between items-baseline mb-2">
        <div className="flex items-baseline gap-4">
          <h4 className="text-gray-900 xsm:text-lg">
            {t('main-entity')} {lot.name}
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <div onClick={(event) => event.stopPropagation()}>
            <Checkbox
              checked={selected}
              onCheckedChange={() => onSelect(lot)}
              className="h-5 w-5"
              aria-label={`Select ${lot.name}`}
            />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center mb-3 xsm:mb-0">
          <div className="flex items-baseline">
            <p className="signal-text-s text-gray-500 mr-1">Lot Value</p>
            <h5 className="text-primary-500 xsm:text-[16px]">${formatNumber(lot.price)}</h5>
          </div>
          <StatusBadge status={lot.status} />
        </div>
        <ul className="flex flex-col gap-3">
          <Detail icon={RangeIcon}>
            {t('customer.DetailCard.signalFinancingAvailable', { tenantName: site.name })}
          </Detail>
          <Detail icon={PopulationIcon}>
            {lot.population
              ? `${formatNumber(lot.population)} ${t('customer.DetailCard.population')}`
              : t('notAvailable')}
          </Detail>
          {lot.status === 'sold' && lastSale && (
            <Detail icon={CalendarIcon}>
              {t('customer.DetailCard.lastSoldAt')} {formatDate(lastSale.date)}
            </Detail>
          )}
          <Detail icon={PinIcon}>
            {lot.zipCodesCount} {t('customer.DetailCard.zipcodes')}
          </Detail>
        </ul>
      </div>
    </div>
  );
}
