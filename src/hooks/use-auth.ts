'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';
import { useMonthStore } from '@/stores/month.store';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/utils';
import type { LoginPayload, RegisterPayload } from '@/types';

export function useUser() {
  const { token, setUser, logout } = useAuthStore();

  return useQuery({
    queryKey: ['user', 'me'],
    queryFn: async () => {
      try {
        const user = await authService.getMe();
        setUser(user);
        return user;
      } catch (error: unknown) {
        const status = (error as { response?: { status?: number } })?.response?.status;
        if (status === 401 || status === 403) {
          logout();
        }
        throw error;
      }
    },
    enabled: !!token,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const { setAuth } = useAuthStore();
  const { setActiveMonth } = useMonthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: LoginPayload) => authService.login(data),
    onSuccess: (data) => {
      setActiveMonth(null);
      queryClient.clear();
      setAuth(data.user, data.token);
      toast.success('Welcome back!');
      router.push(data.user.messName ? `/${data.user.messName}/months` : '/');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Login failed'));
    },
  });
}

export function useRegister() {
  const { setAuth } = useAuthStore();
  const { setActiveMonth } = useMonthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegisterPayload) => authService.register(data),
    onSuccess: (data) => {
      setActiveMonth(null);
      queryClient.clear();
      setAuth(data.user, data.token);
      toast.success('Welcome!');
      router.push(data.user.messName ? `/${data.user.messName}/months` : '/');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Registration failed'));
    },
  });
}

export function useAllUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => authService.getAllUsers(),
  });
}

export function useToggleUserActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => authService.toggleUserActive(userId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success(data.isActive ? 'Member enabled' : 'Member disabled');
    },
    onError: (error: unknown) => {
      toast.error(getErrorMessage(error, 'Failed to update member'));
    },
  });
}

export function useLogout() {
  const { logout } = useAuthStore();
  const { setActiveMonth } = useMonthStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      logout();
      setActiveMonth(null);
      queryClient.clear();
      router.push('/');
    },
  });
}
