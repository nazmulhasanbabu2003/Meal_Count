'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { MobileDock } from '@/components/layout/mobile-dock';
import { useAuthStore } from '@/stores/auth.store';
import { useUser } from '@/hooks/use-auth';
import { PageLoader } from '@/components/shared/loading-spinner';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { token, _hasHydrated } = useAuthStore();
  const { isLoading } = useUser();

  useEffect(() => {
    if (_hasHydrated && !token) {
      router.push('/');
    }
  }, [token, _hasHydrated, router]);

  if (!_hasHydrated) return <PageLoader />;
  if (!token) return null;
  if (isLoading) return <PageLoader />;

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <Sidebar className="hidden w-64 lg:flex" />

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 pb-20 lg:p-6 lg:pb-6">
          {children}
        </main>
        <MobileDock />
      </div>
    </div>
  );
}
