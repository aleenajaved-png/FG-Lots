import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { VISIBLE_ZIP_CODES } from '@/lib/constants';

export function ZipCodes({ zipCodes }) {
  const t = useTranslations();
  const [expanded, setExpanded] = useState(false);
  const hiddenCount = zipCodes.length - VISIBLE_ZIP_CODES;

  return (
    <div className="flex gap-xsm flex-wrap max-h-[300px] hover-scrollbar overflow-y-auto">
      {(expanded ? zipCodes : zipCodes.slice(0, VISIBLE_ZIP_CODES)).map((zipCode) => (
        <Badge
          key={zipCode}
          variant="secondary"
          className="px-2.5 py-xxsm signal-text-xxs rounded-[28px] gap-1 group-hover:bg-white"
        >
          {zipCode}
        </Badge>
      ))}
      {hiddenCount > 0 && (
        <Badge
          variant="secondary"
          className="px-2.5 py-xxsm signal-text-xxs rounded-[28px] text-primary-500 cursor-pointer group-hover:bg-white"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? `- ${t('less')}` : `+${hiddenCount}`}
        </Badge>
      )}
    </div>
  );
}
