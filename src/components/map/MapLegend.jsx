import { useTranslations } from 'next-intl';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useMarketStats } from '@/context/MarketStatsProvider';
import { STATUS_DOT_CLASS } from '@/lib/constants';
import { site } from '@/lib/site';

const REVIEW_NOTE = `${site.name} team will review your profile to consider business opportunity`;

const ITEMS = [
  { id: 'all', label: 'allMarkets', description: 'All lots' },
  { id: 'available', label: 'availableMarkets', description: 'Available for Purchase' },
  {
    id: 'pending',
    label: 'pendingMarkets',
    description: `These markets are not completely sold yet. \n\nYou can still show EOR - Expression of Interest in a pending market. ${REVIEW_NOTE}`,
  },
  {
    id: 'sold',
    label: 'soldMarkets',
    description: `You can still show EOR - Expression of Interest in a sold market. ${REVIEW_NOTE}`,
  },
  {
    id: 'resale',
    label: 'resaleMarkets',
    description: `This is an established franchise, and the owner has requested to sell. ${REVIEW_NOTE}`,
  },
];

/** Status filter over the map; clicking the active status clears it. */
export function MapLegend({ className, status, onStatusChange }) {
  const t = useTranslations('customer.mapView');
  const { statuses, getStatusName } = useMarketStats();
  const activeId = status === undefined || status === '' ? 'all' : getStatusName(status);

  const handleClick = (id) => {
    const next = statuses[id];
    onStatusChange(status === next ? '' : next);
  };

  return (
    <ul
      className={`bg-white h-10 w-fit absolute top-[24px] right-[24px] signal-text-xxs text-gray-900 flex items-center gap-2 rounded-xsm p-2 shadow-mapDo md:transform md:left-1/2 md:-translate-x-1/2 md:right-[50%] xsm:px-4 xsm:pt-0 xsm:pb-3 xsm:gap-0 xsm:w-full xsm:justify-between ${className}`}
    >
      <TooltipProvider>
        {ITEMS.map(({ id, label, description }) => (
          <li key={id}>
            <Tooltip>
              <TooltipTrigger
                className={`flex items-center gap-1 whitespace-nowrap hover:bg-primary-50 px-2 py-1.5 ${
                  id === activeId ? 'bg-primary-50' : ''
                }`}
                onClick={() => handleClick(id)}
              >
                {STATUS_DOT_CLASS[id] && (
                  <span className={`h-2.5 w-2.5 flex rounded-full ${STATUS_DOT_CLASS[id]}`} />
                )}
                {t(label)}
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={10} className="max-w-[317px]">
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-b-8 border-b-black" />
                <p className="whitespace-pre-wrap">{description}</p>
              </TooltipContent>
            </Tooltip>
          </li>
        ))}
      </TooltipProvider>
    </ul>
  );
}
