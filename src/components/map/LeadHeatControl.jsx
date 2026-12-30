import { useTranslations } from 'next-intl';
import { FLAME_GRADIENT } from '@/lib/lead-heat';

const CARD_CLASS =
  'absolute bottom-6 right-[62px] w-[176px] rounded-xsm bg-white p-3 signal-text-xxs text-gray-900 shadow-mapDo xsm:bottom-9 xsm:w-[150px] xsm:p-2';

/** Switches the lead heat map on and off, and explains its colours. Sits left of the zoom buttons. */
export function LeadHeatControl({ active, onToggle }) {
  const t = useTranslations('map.leadHeat');
  return (
    <div className={CARD_CLASS}>
      <button
        type="button"
        role="switch"
        aria-checked={active}
        className="flex w-full items-center justify-between gap-2"
        onClick={onToggle}
      >
        {t('title')}
        <span
          className={`flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition-colors ${
            active ? 'bg-primary-500' : 'bg-gray-300'
          }`}
        >
          <span
            className={`h-3 w-3 rounded-full bg-white transition-transform ${
              active ? 'translate-x-3' : ''
            }`}
          />
        </span>
      </button>
      {active && (
        <>
          <div className="mt-2 h-2 rounded-full" style={{ background: FLAME_GRADIENT }} />
          <div className="mt-1 flex justify-between text-gray-500">
            <span>{t('fewer')}</span>
            <span>{t('more')}</span>
          </div>
        </>
      )}
    </div>
  );
}
