import api from './api';
import type { ApiResponse, Payment } from '@/types';

export const paymentService = {
  add: (monthId: string, data: { userId: string; amount: number; method?: string; note?: string; date: string }) =>
    api.post<ApiResponse<Payment>>(`/payments/${monthId}`, data).then((r) => r.data.data),

  update: (monthId: string, paymentId: string, data: Partial<{ userId: string; amount: number; method: string; note: string; date: string }>) =>
    api.patch<ApiResponse<Payment>>(`/payments/${monthId}/${paymentId}`, data).then((r) => r.data.data),

  getAll: (monthId: string, params?: { month?: number; year?: number; userId?: string }) =>
    api.get<ApiResponse<Payment[]>>(`/payments/${monthId}`, { params }).then((r) =>
      // Prisma Decimal serializes to a string; coerce to number so arithmetic
      // (e.g. totals) works instead of string-concatenating.
      r.data.data.map((p) => ({ ...p, amount: Number(p.amount) })),
    ),

  delete: (monthId: string, paymentId: string) =>
    api.delete(`/payments/${monthId}/${paymentId}`).then((r) => r.data),
};
