'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMonthStore } from '@/stores/month.store';
import { useMyMonths } from '@/hooks/use-months';
import { parseMonthSlug } from '@/lib/month-slug';
import { PageLoader } from '@/components/shared/loading-spinner';

export default function MonthSlugLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ messName: string; monthSlug: string }>;
}) {
  const router = useRouter();
  const { activeMonth, setActiveMonth } = useMonthStore();
  const { data: months, isLoading } = useMyMonths();
  const [resolvedSlug, setResolvedSlug] = useState<string | null>(null);
  const [messName, setMessName] = useState<string | null>(null);

  useEffect(() => {
    params.then((p) => { setResolvedSlug(p.monthSlug); setMessName(p.messName); });
  }, [params]);

  useEffect(() => {
    if (!resolvedSlug || isLoading || !months) return;

    const parsed = parseMonthSlug(resolvedSlug);
    if (!parsed) {
      router.push(`/${messName}/months`);
      return;
    }

    // Find matching month
    const match = months.find((m) => m.month === parsed.month && m.year === parsed.year);
    if (!match) {
      router.push(`/${messName}/months`);
      return;
    }

    // Set active month if not already set or different
    if (!activeMonth || activeMonth.id !== match.id) {
      setActiveMonth(match);
    }
  }, [resolvedSlug, messName, months, isLoading, activeMonth, setActiveMonth, router]);

  if (!resolvedSlug) return <PageLoader />;

  // If activeMonth is already set for this slug, render immediately (avoids flash on refetch)
  const parsed = parseMonthSlug(resolvedSlug);
  if (activeMonth && parsed && activeMonth.month === parsed.month && activeMonth.year === parsed.year) {
    return <>{children}</>;
  }

  if (isLoading || !months) return <PageLoader />;
  if (!parsed) return null;

  const match = months.find((m) => m.month === parsed.month && m.year === parsed.year);
  if (!match) return null;

  return <>{children}</>;
}
