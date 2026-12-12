import api from './api';
import type { ApiResponse, Meal, MealSummary, GroupMealSummary, MonthGrid } from '@/types';

export const mealService = {
  toggle: (monthId: string, data: { date: string; mealType: string; quantity: number; userId?: string }) =>
    api.post<ApiResponse<Meal>>(`/meals/${monthId}/toggle`, data).then((r) => r.data.data),

  bulkUpdate: (monthId: string, data: { date: string; breakfast: boolean; lunch: boolean; dinner: boolean; userId?: string }) =>
    api.post<ApiResponse<Meal>>(`/meals/${monthId}/bulk`, data).then((r) => r.data.data),

  getByDate: (monthId: string, date: string) =>
    api.get<ApiResponse<Meal[]>>(`/meals/${monthId}/date`, { params: { date } }).then((r) => r.data.data),

  getByMonth: (monthId: string, month: number, year: number) =>
    api.get<ApiResponse<Meal[]>>(`/meals/${monthId}/month`, { params: { month, year } }).then((r) => r.data.data),

  getUserSummary: (monthId: string, month: number, year: number, userId?: string) =>
    api.get<ApiResponse<MealSummary>>(`/meals/${monthId}/summary/user`, { params: { month, year, userId } }).then((r) => r.data.data),

  getGroupSummary: (monthId: string, month: number, year: number) =>
    api.get<ApiResponse<GroupMealSummary[]>>(`/meals/${monthId}/summary/group`, { params: { month, year } }).then((r) => r.data.data),

  getMonthGrid: (monthId: string, month: number, year: number) =>
    api.get<ApiResponse<MonthGrid>>(`/meals/${monthId}/grid`, { params: { month, year } }).then((r) => r.data.data),
};
