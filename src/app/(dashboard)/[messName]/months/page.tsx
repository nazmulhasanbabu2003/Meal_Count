'use client';

import { useEffect } from 'react';
import { useMonthStore } from '@/stores/month.store';
import { MonthSelector } from '@/components/dashboard/month-selector';

export default function MonthsPage() {
  const { setActiveMonth } = useMonthStore();

  useEffect(() => {
    setActiveMonth(null);
  }, [setActiveMonth]);

  return <MonthSelector />;
}
