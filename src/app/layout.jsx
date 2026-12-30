import { site } from '@/lib/site';
import { Providers } from './providers';
import './globals.css';

export const metadata = {
  title: site.title,
  description: site.description,
  openGraph: { title: site.title, description: site.description },
  twitter: { card: 'summary', title: site.title, description: site.description },
};

const brandVariables = {
  '--brand-primary': site.theme.brandColor,
  '--brand-primary-light': site.theme.brandColorLight,
  '--brand-primary-dark': site.theme.brandColorDark,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" style={brandVariables}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
