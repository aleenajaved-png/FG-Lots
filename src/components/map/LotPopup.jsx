import { useTranslations } from 'next-intl';
import { ArrowRightIcon, CloseIcon, PinIcon, PopulationIcon } from '@/components/icons';
import { StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/lib/utils';

/** Card opened by clicking a lot's hover label on the map. */
export function LotPopup({ lot, onClose, onMouseEnter, onMouseLeave, onViewDetails }) {
  const t = useTranslations();
  return (
    <div
      className="p-4 gap-1 shadow-lg rounded-sm bg-white w-fit min-w-[300px] relative z-20"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="flex justify-between items-center mb-1">
        <div className="flex items-center gap-4">
          <h4 className="text-[20px]">
            {t('main-entity')} {lot.name}
          </h4>
        </div>
        <Button variant="link" size="icon_no_padding" onClick={onClose}>
          <CloseIcon />
        </Button>
      </div>
      <div className="flex flex-col gap-[8px]">
        <div className="flex justify-between items-center">
          <h6 className="text-primary-500 pr-2 text-nowrap heading-S">
            <span className="text-gray-500 signal-text-s pr-1">Lot Value</span>$
            {formatNumber(lot.price)}
          </h6>
          <StatusBadge status={lot.status} />
        </div>
        <ul className="flex flex-col gap-[6px]">
          <li className="flex items-center gap-2">
            <PopulationIcon />
            <span className="signal-text-s text-gray-700">
              {formatNumber(lot.population) || t('notAvailable')}
            </span>
          </li>
          <li className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <PinIcon />
              <span className="signal-text-s text-gray-700">
                {formatNumber(lot.zipCodesCount) || 0}
              </span>
            </div>
            <Button
              variant="link"
              size="iconbtn"
              className="flex items-center justify-center signal-text-s text-primary-900 gap-[2px] p-0"
              onClick={(event) => {
                event.stopPropagation();
                onViewDetails(lot);
              }}
            >
              <span className="flex items-center text-[12px] signal-text-s">View detail</span>
              <ArrowRightIcon />
            </Button>
          </li>
        </ul>
      </div>
    </div>
  );
}
