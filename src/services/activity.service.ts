import api from './api';
import type { ApiResponse, ActivityLogsResponse } from '@/types';

export const activityService = {
  getActivities: (monthId: string, params?: { limit?: number; offset?: number }) =>
    api.get<ApiResponse<ActivityLogsResponse>>(`/activities/${monthId}`, { params }).then((r) => r.data.data),
};
