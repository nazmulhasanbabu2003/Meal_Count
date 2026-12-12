import api from './api';
import type { ApiResponse, MonthlyReport, DashboardStats } from '@/types';

export const reportService = {
  getMonthlyReport: (monthId: string, month: number, year: number) =>
    api.get<ApiResponse<MonthlyReport>>(`/reports/${monthId}/monthly`, { params: { month, year } }).then((r) => r.data.data),

  getDashboardStats: (monthId: string) =>
    api.get<ApiResponse<DashboardStats>>(`/reports/${monthId}/dashboard`).then((r) => r.data.data),
};
