'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { expenseService } from '@/services/expense.service';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/utils';
import type { ExpenseCategory } from '@/types';

export function useExpenses(monthId: string, params?: { month?: number; year?: number; category?: string }) {
  return useQuery({
    queryKey: ['expenses', monthId, params],
    queryFn: () => expenseService.getAll(monthId, params),
    enabled: !!monthId,
  });
}

export function useExpenseSummary(monthId: string, month: number, year: number) {
  return useQuery({
    queryKey: ['expenses', monthId, 'summary', month, year],
    queryFn: () => expenseService.getSummary(monthId, month, year),
    enabled: !!monthId,
  });
}

export function useAddExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, ...data }: { monthId: string; category: ExpenseCategory; amount: number; description?: string; date: string; receipt?: File }) =>
      expenseService.add(monthId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['expenses', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['activities', variables.monthId] });
      toast.success('Expense added');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to add expense'));
    },
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, expenseId, ...data }: { monthId: string; expenseId: string; category?: ExpenseCategory; amount?: number; description?: string; date?: string }) =>
      expenseService.update(monthId, expenseId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['expenses', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['activities', variables.monthId] });
      toast.success('Expense updated');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to update expense'));
    },
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, expenseId }: { monthId: string; expenseId: string }) =>
      expenseService.delete(monthId, expenseId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['expenses', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['activities', variables.monthId] });
      toast.success('Expense deleted');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to delete expense'));
    },
  });
}
