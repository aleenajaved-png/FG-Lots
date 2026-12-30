import { useTranslations } from 'next-intl';
import { LAYOUTS } from '@/lib/constants';

/** Prototype only: compares two ways of revealing the lead heat map. */
export function LayoutSwitch({ layout, onChange }) {
  const t = useTranslations('layoutSwitch');
  return (
    <div
      role="group"
      aria-label={t('label')}
      className="flex rounded-xsm border-1 border-gray-100 bg-white p-0.5 mr-3 xsm:absolute xsm:right-lg xsm:top-[6px] xsm:mr-0"
    >
      {Object.values(LAYOUTS).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={layout === option}
          title={t(`${option}.hint`)}
          className={`h-8 rounded-xsm px-3 signal-text-xs whitespace-nowrap transition-colors xsm:h-6 xsm:px-2 ${
            layout === option ? 'bg-primary-500 text-white' : 'text-gray-800 hover:bg-primary-50'
          }`}
          onClick={() => onChange(option)}
        >
          {t(`${option}.name`)}
        </button>
      ))}
    </div>
  );
}
