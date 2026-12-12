'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { paymentService } from '@/services/payment.service';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/utils';

export function usePayments(monthId: string, params?: { month?: number; year?: number; userId?: string }) {
  return useQuery({
    queryKey: ['payments', monthId, params],
    queryFn: () => paymentService.getAll(monthId, params),
    enabled: !!monthId,
  });
}

export function useAddPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, ...data }: { monthId: string; userId: string; amount: number; method?: string; note?: string; date: string }) =>
      paymentService.add(monthId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['payments', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['activities', variables.monthId] });
      toast.success('Payment recorded');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to add payment'));
    },
  });
}

export function useUpdatePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, paymentId, ...data }: { monthId: string; paymentId: string; userId?: string; amount?: number; method?: string; note?: string; date?: string }) =>
      paymentService.update(monthId, paymentId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['payments', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['activities', variables.monthId] });
      toast.success('Payment updated');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to update payment'));
    },
  });
}

export function useDeletePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, paymentId }: { monthId: string; paymentId: string }) =>
      paymentService.delete(monthId, paymentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['payments', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['activities', variables.monthId] });
      toast.success('Payment deleted');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to delete payment'));
    },
  });
}
