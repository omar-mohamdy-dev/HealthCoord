import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'HealthCoord — Care Coordination Platform',
    template: '%s | HealthCoord',
  },
  description:
    'Hospital-grade DME ordering, insurance verification, and care coordination — connecting clinics, vendors, and patients.',
  keywords: ['DME', 'healthcare', 'medical equipment', 'care coordination', 'HIPAA'],
  authors: [{ name: 'HealthCoord' }],
  viewport: 'width=device-width, initial-scale=1',
  robots: 'noindex, nofollow',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
