import type { Metadata, Viewport } from 'next';
import { ClientShell } from '@/components/ui/ClientShell';
import './globals.css';

export const metadata: Metadata = {
  title: 'Gaple Assist',
  description: 'Asisten taktis permainan gaple — baca permainan, pilih langkah terbaik.',
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'Gaple' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#0b1210',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-[var(--bg)] text-[var(--text-primary)] font-sans" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <ClientShell>{children}</ClientShell>
      </body>
    </html>
  );
}
