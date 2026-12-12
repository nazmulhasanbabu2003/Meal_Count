import api from './api';
import type { ApiResponse, Expense, ExpenseCategory, ExpenseSummary } from '@/types';

export const expenseService = {
  add: (monthId: string, data: { category: ExpenseCategory; amount: number; description?: string; date: string; receipt?: File }) => {
    const { receipt, ...fields } = data;
    if (receipt) {
      const formData = new FormData();
      Object.entries(fields).forEach(([k, v]) => { if (v != null) formData.append(k, String(v)); });
      formData.append('receipt', receipt);
      return api.post<ApiResponse<Expense>>(`/expenses/${monthId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then((r) => r.data.data);
    }
    return api.post<ApiResponse<Expense>>(`/expenses/${monthId}`, fields).then((r) => r.data.data);
  },

  update: (monthId: string, expenseId: string, data: Partial<{ category: ExpenseCategory; amount: number; description: string; date: string }>) =>
    api.patch<ApiResponse<Expense>>(`/expenses/${monthId}/${expenseId}`, data).then((r) => r.data.data),

  delete: (monthId: string, expenseId: string) =>
    api.delete(`/expenses/${monthId}/${expenseId}`).then((r) => r.data),

  getAll: (monthId: string, params?: { month?: number; year?: number; category?: string }) =>
    api.get<ApiResponse<Expense[]>>(`/expenses/${monthId}`, { params }).then((r) =>
      // Prisma Decimal serializes to a string; coerce to number for arithmetic.
      r.data.data.map((e) => ({ ...e, amount: Number(e.amount) })),
    ),

  getSummary: (monthId: string, month: number, year: number) =>
    api.get<ApiResponse<ExpenseSummary>>(`/expenses/${monthId}/summary`, { params: { month, year } }).then((r) => r.data.data),
};
