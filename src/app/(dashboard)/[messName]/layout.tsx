'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import { useUser } from '@/hooks/use-auth';
import { PageLoader } from '@/components/shared/loading-spinner';

export default function MessLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const params = useParams();
  const routeMess = params.messName as string;
  const { user } = useAuthStore();
  const { isLoading } = useUser();

  // Once the current user is known, block access to any mess that isn't theirs.
  useEffect(() => {
    if (!user) return;
    if (user.messName && routeMess !== user.messName) {
      router.replace(`/${user.messName}/months`);
    }
  }, [user, routeMess, router]);

  if (isLoading && !user) return <PageLoader />;
  if (user?.messName && routeMess !== user.messName) return <PageLoader />;

  return <>{children}</>;
}
