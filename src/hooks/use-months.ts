'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { monthService } from '@/services/month.service';
import { useMonthStore } from '@/stores/month.store';
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/utils';

function invalidateMonthRelated(queryClient: ReturnType<typeof useQueryClient>, monthId: string) {
  queryClient.invalidateQueries({ queryKey: ['month', monthId] });
  queryClient.invalidateQueries({ queryKey: ['months'] });
  queryClient.invalidateQueries({ queryKey: ['dashboard', monthId] });
  queryClient.invalidateQueries({ queryKey: ['report', monthId] });
  queryClient.invalidateQueries({ queryKey: ['meals', monthId] });
  queryClient.invalidateQueries({ queryKey: ['expenses', monthId] });
  queryClient.invalidateQueries({ queryKey: ['payments', monthId] });
  queryClient.invalidateQueries({ queryKey: ['activities', monthId] });
}

export function useMyMonths() {
  return useQuery({
    queryKey: ['months'],
    queryFn: () => monthService.getMyMonths(),
  });
}

export function useMonth(monthId: string) {
  return useQuery({
    queryKey: ['month', monthId],
    queryFn: () => monthService.getMonth(monthId),
    enabled: !!monthId,
  });
}

export function useCreateMonth() {
  const queryClient = useQueryClient();
  const { setActiveMonth } = useMonthStore();

  return useMutation({
    mutationFn: (data: { month: number; year: number; memberIds?: string[] }) => monthService.create(data),
    onSuccess: (month) => {
      queryClient.invalidateQueries({ queryKey: ['months'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setActiveMonth(month);
      toast.success('Month created!');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to create month'));
    },
  });
}

export function useUpdateMonth() {
  const queryClient = useQueryClient();
  const { activeMonth, setActiveMonth } = useMonthStore();

  return useMutation({
    mutationFn: ({ monthId, ...data }: { monthId: string; month?: number; year?: number }) =>
      monthService.updateMonth(monthId, data),
    onSuccess: (updatedMonth) => {
      invalidateMonthRelated(queryClient, updatedMonth.id);
      if (activeMonth?.id === updatedMonth.id) {
        setActiveMonth({ ...activeMonth, ...updatedMonth });
      }
      toast.success('Month updated');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to update month'));
    },
  });
}

export function useDeleteMonth() {
  const queryClient = useQueryClient();
  const { setActiveMonth } = useMonthStore();
  const messName = useAuthStore((s) => s.user?.messName);
  const router = useRouter();

  return useMutation({
    mutationFn: (monthId: string) => monthService.deleteMonth(monthId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['months'] });
      setActiveMonth(null);
      toast.success('Month deleted successfully');
      router.push(`/${messName}/months`);
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to delete month'));
    },
  });
}

export function useAddMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, ...data }: { monthId: string; name: string; email: string; password: string; phone?: string }) =>
      monthService.addMember(monthId, data),
    onSuccess: (_, variables) => {
      invalidateMonthRelated(queryClient, variables.monthId);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Member added successfully');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to add member'));
    },
  });
}

export function useAddMembers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, memberIds }: { monthId: string; memberIds: string[] }) =>
      monthService.addMembers(monthId, memberIds),
    onSuccess: (_, variables) => {
      invalidateMonthRelated(queryClient, variables.monthId);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Members added successfully');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to add members'));
    },
  });
}

export function useRemoveMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, memberId }: { monthId: string; memberId: string }) =>
      monthService.removeMember(monthId, memberId),
    onSuccess: (_, variables) => {
      invalidateMonthRelated(queryClient, variables.monthId);
      toast.success('Member removed');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to remove member'));
    },
  });
}

export function useUpdateMemberRent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, memberId, rent }: { monthId: string; memberId: string; rent: number }) =>
      monthService.updateMemberRent(monthId, memberId, rent),
    onSuccess: (_, variables) => {
      invalidateMonthRelated(queryClient, variables.monthId);
      toast.success('Rent updated');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to update rent'));
    },
  });
}

export function useToggleMemberActive() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, memberId }: { monthId: string; memberId: string }) =>
      monthService.toggleMemberActive(monthId, memberId),
    onSuccess: (_, variables) => {
      invalidateMonthRelated(queryClient, variables.monthId);
      toast.success('Member status updated');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to update member status'));
    },
  });
}

export function useMakeMemberAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, memberId }: { monthId: string; memberId: string }) =>
      monthService.makeMemberAdmin(monthId, memberId),
    onSuccess: (_, variables) => {
      invalidateMonthRelated(queryClient, variables.monthId);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Member promoted to admin');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to promote member'));
    },
  });
}

export function useMakeMemberRegular() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ monthId, memberId }: { monthId: string; memberId: string }) =>
      monthService.makeMemberRegular(monthId, memberId),
    onSuccess: (_, variables) => {
      invalidateMonthRelated(queryClient, variables.monthId);
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Admin changed to member');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to change role'));
    },
  });
}

export function useToggleMonthClosed() {
  const queryClient = useQueryClient();
  const { activeMonth, setActiveMonth } = useMonthStore();

  return useMutation({
    mutationFn: (monthId: string) => monthService.toggleMonthClosed(monthId),
    onSuccess: (updatedMonth) => {
      invalidateMonthRelated(queryClient, updatedMonth.id);
      if (activeMonth?.id === updatedMonth.id) {
        setActiveMonth({ ...activeMonth, ...updatedMonth });
      }
      toast.success(updatedMonth.is_closed ? 'Month closed' : 'Month reopened');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to toggle month status'));
    },
  });
}
