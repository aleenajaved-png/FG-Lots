import Image from 'next/image';
import { MailIcon, PhoneIcon } from '@/components/icons';
import { site } from '@/lib/site';
import { LayoutSwitch } from './LayoutSwitch';

export function Header({ layout, onLayoutChange }) {
  const { logoRedirectLink, contactEmail, contactPhone } = site.header;
  return (
    <header className="fixed top-0 left-0 flex items-center justify-between px-xxl border-b border-gray-50 z-50 min-h-[78px] xsm:flex-col xsm:p-sm xsm:px-lg xsm:gap-lg xsm:justify-start xsm:items-start bg-white w-full">
      <div className="flex items-center justify-start gap-xl xsm:gap-lg">
        <span
          className="flex border-r-1 border-gray-50 pr-5 xsm:pr-4 cursor-pointer"
          onClick={() => window.open(logoRedirectLink, '_blank')}
        >
          <Image src={site.logo} width={99} height={30} alt="logo" priority />
        </span>
      </div>
      <div className="flex items-center justify-start gap-5">
        <LayoutSwitch layout={layout} onChange={onLayoutChange} />
        <span className="flex gap-sm signal-text-s text-black xsm:text-xs">
          <MailIcon />
          {contactEmail}
        </span>
        <span className="flex gap-sm signal-text-s text-black xsm:text-xs">
          <PhoneIcon />
          {contactPhone}
        </span>
      </div>
    </header>
  );
}
