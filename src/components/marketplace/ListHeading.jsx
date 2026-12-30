import { useTranslations } from 'next-intl';
import { QuestionIcon } from '@/components/icons';

export function ListHeading({ onHowItWorks }) {
  const t = useTranslations('customer.list');
  return (
    <div className="flex flex-col justify-center gap-y-2 pb-2 sm:px-2">
      <div className="flex items-center justify-between">
        <h4>{t('lotsMarketplace')}</h4>
        <p
          className="flex items-center gap-1 text-primary-500 signal-text-l cursor-pointer"
          onClick={onHowItWorks}
        >
          {t('howItWorks')} <QuestionIcon />
        </p>
      </div>
      <p className="text-gray-400 signal-text-s">{t('description')}</p>
    </div>
  );
}
