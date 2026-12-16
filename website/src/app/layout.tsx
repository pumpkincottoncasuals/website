import type { Metadata } from 'next';
import { StoreProvider } from '@/context/store-context';
import { Header } from '@/components/common/header';
import { Footer } from '@/components/common/footer';
import { CartDrawer } from '@/components/common/cart-drawer';
import { LocationModal } from '@/components/common/location-modal';
import { SizeGuideModal } from '@/components/common/size-guide-modal';
import { QuickViewModal } from '@/components/product/quick-view-modal';
import { Toast } from '@/components/common/toast';
import { ClarityAnalytics } from '@/components/analytics/clarity';
import { SkeletonProvider } from '@/components/common/skeleton-provider';
import { RouteSkeletonGuard } from '@/components/common/route-skeleton-guard';
import 'react-loading-skeleton/dist/skeleton.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'PUMPKIN | Kids Casuals & Everyday Wear — Shri Bhagwati Textiles',
  description:
    'Shop comfortable kids casuals by PUMPKIN (Shri Bhagwati Textiles). Frocks, rompers, night suits, and everyday kids essentials.',
  keywords:
    'kids clothing, kids frocks, baby rompers, night suits, boys casual sets, childrens fashion, toddler clothing india',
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
      <body className="min-h-full flex flex-col font-sans bg-white text-[#363636] overflow-x-clip">
        <SkeletonProvider>
          <StoreProvider>
            <Header />
            <main className="flex-1 w-full overflow-x-clip">
              <RouteSkeletonGuard>{children}</RouteSkeletonGuard>
            </main>
            <Footer />
            <CartDrawer />
            <LocationModal />
            <SizeGuideModal />
            <QuickViewModal />
            <Toast />
            <ClarityAnalytics />
          </StoreProvider>
        </SkeletonProvider>
      </body>
    </html>
  );
}
