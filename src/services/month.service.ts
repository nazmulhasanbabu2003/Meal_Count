import api from './api';
import type { ApiResponse, MessMonth, MonthMember } from '@/types';

export const monthService = {
  create: (data: { month: number; year: number; memberIds?: string[] }) =>
    api.post<ApiResponse<MessMonth>>('/months', data).then((r) => r.data.data),

  getMyMonths: () =>
    api.get<ApiResponse<MessMonth[]>>('/months').then((r) => r.data.data),

  getMonth: (monthId: string) =>
    api.get<ApiResponse<MessMonth>>(`/months/${monthId}`).then((r) => r.data.data),

  updateMonth: (monthId: string, data: { month?: number; year?: number }) =>
    api.patch<ApiResponse<MessMonth>>(`/months/${monthId}`, data).then((r) => r.data.data),

  deleteMonth: (monthId: string) =>
    api.delete(`/months/${monthId}`).then((r) => r.data),

  addMember: (monthId: string, data: { name: string; email: string; password: string; phone?: string }) =>
    api.post<ApiResponse<MonthMember>>(`/months/${monthId}/members`, data).then((r) => r.data.data),

  addMembers: (monthId: string, memberIds: string[]) =>
    api.post(`/months/${monthId}/members/batch`, { memberIds }).then((r) => r.data),

  removeMember: (monthId: string, memberId: string) =>
    api.delete(`/months/${monthId}/members/${memberId}`).then((r) => r.data),

  updateMemberRent: (monthId: string, memberId: string, rent: number) =>
    api.patch(`/months/${monthId}/members/${memberId}/rent`, { rent }).then((r) => r.data.data),

  toggleMemberActive: (monthId: string, memberId: string) =>
    api.patch(`/months/${monthId}/members/${memberId}/toggle-active`).then((r) => r.data.data),

  makeMemberAdmin: (monthId: string, memberId: string) =>
    api.patch(`/months/${monthId}/members/${memberId}/make-admin`).then((r) => r.data.data),

  makeMemberRegular: (monthId: string, memberId: string) =>
    api.patch(`/months/${monthId}/members/${memberId}/make-member`).then((r) => r.data.data),

  toggleMonthClosed: (monthId: string) =>
    api.patch<ApiResponse<MessMonth>>(`/months/${monthId}/toggle-closed`).then((r) => r.data.data),
};
