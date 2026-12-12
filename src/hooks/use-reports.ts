'use client';

import { useQuery } from '@tanstack/react-query';
import { reportService } from '@/services/report.service';

export function useDashboardStats(monthId: string) {
  return useQuery({
    queryKey: ['dashboard', monthId],
    queryFn: () => reportService.getDashboardStats(monthId),
    enabled: !!monthId,
    refetchInterval: 60 * 1000,
  });
}

export function useMonthlyReport(monthId: string, month: number, year: number) {
  return useQuery({
    queryKey: ['report', monthId, month, year],
    queryFn: () => reportService.getMonthlyReport(monthId, month, year),
    enabled: !!monthId,
  });
}
