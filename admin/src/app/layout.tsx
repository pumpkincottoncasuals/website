import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'PUMPKIN | Inventory Admin — Shri Bhagwati Textiles',
  description: 'Stock and inventory management admin panel for PUMPKIN (Shri Bhagwati Textiles).',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}

