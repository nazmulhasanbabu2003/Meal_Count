'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { mealService } from '@/services/meal.service';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/utils';

export function useMealsByDate(monthId: string, date: string) {
  return useQuery({
    queryKey: ['meals', monthId, date],
    queryFn: () => mealService.getByDate(monthId, date),
    enabled: !!monthId && !!date,
  });
}

export function useMealsByMonth(monthId: string, month: number, year: number) {
  return useQuery({
    queryKey: ['meals', monthId, 'month', month, year],
    queryFn: () => mealService.getByMonth(monthId, month, year),
    enabled: !!monthId,
  });
}

export function useMonthGrid(monthId: string, month: number, year: number) {
  return useQuery({
    queryKey: ['meals', monthId, 'grid', month, year],
    queryFn: () => mealService.getMonthGrid(monthId, month, year),
    enabled: !!monthId,
  });
}

export function useGroupMealSummary(monthId: string, month: number, year: number) {
  return useQuery({
    queryKey: ['meals', monthId, 'summary', month, year],
    queryFn: () => mealService.getGroupSummary(monthId, month, year),
    enabled: !!monthId,
  });
}

export function useToggleMeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, ...data }: { monthId: string; date: string; mealType: string; quantity: number; userId?: string }) =>
      mealService.toggle(monthId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['meals', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['report', variables.monthId] });
      queryClient.invalidateQueries({ queryKey: ['activities', variables.monthId] });
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to update meal'));
    },
  });
}
