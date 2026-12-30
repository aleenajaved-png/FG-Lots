import Lottie from 'lottie-react';
import { useTranslations } from 'next-intl';
import animation from '@/assets/loader.json';

export function MapLoader({ hideText }) {
  const t = useTranslations();
  return (
    <div className="flex h-full w-full justify-center items-center relative">
      <div className="h-full w-full flex flex-col gap-6 items-center justify-center">
        <Lottie
          animationData={animation}
          style={{ height: '100%', width: '100%', maxHeight: '300px' }}
        />
        {!hideText && (
          <p className="text-center signal-text-l text-gray-700">{t('mapLoading')}</p>
        )}
      </div>
    </div>
  );
}
