import { useTranslations } from 'next-intl';
import { HideListIcon, ShowListIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';

/** "Full View" / "List View" button over the map (desktop only). */
export function MapListToggle({ showList, onClick }) {
  const t = useTranslations('button');
  return (
    <Button
      variant="outlineNoBorder"
      className="p-3 shadow-mapDo gap-2.5 signal-text-xxs text-black absolute top-[24px] left-[24px] md:hidden"
      onClick={onClick}
    >
      {showList ? <HideListIcon /> : <ShowListIcon />}
      <span className="xl:hidden">{t(showList ? 'fullView' : 'listView')}</span>
    </Button>
  );
}
