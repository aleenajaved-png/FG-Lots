import { useTranslations } from 'next-intl';
import { CrossIcon, DesktopIcon } from '@/components/icons';

/** Slim banner shown on small screens only. */
export function DesktopNotice({ onClose }) {
  const t = useTranslations();
  return (
    <div
      role="alert"
      className="relative w-full hidden sm:flex z-30 bg-primary-900 h-[26px] px-4 py-0 items-center gap-1.5"
    >
      <DesktopIcon />
      <div className="signal-text-xxxs text-white">{t('disclaimer')}</div>
      <div className="ml-auto text-white">
        <CrossIcon onClick={onClose} />
      </div>
    </div>
  );
}
