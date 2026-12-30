'use client';

import { NextIntlClientProvider } from 'next-intl';
import messages from '@/messages/en.json';

export function Providers({ children }) {
  return (
    <NextIntlClientProvider locale="en" timeZone="UTC" messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
