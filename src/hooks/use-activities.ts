'use client';

import { useQuery } from '@tanstack/react-query';
import { activityService } from '@/services/activity.service';

export function useActivities(monthId: string, params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ['activities', monthId, params],
    queryFn: () => activityService.getActivities(monthId, params),
    enabled: !!monthId,
    refetchInterval: 5 * 1000,
  });
}
