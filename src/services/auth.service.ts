import api from './api';
import type { ApiResponse, AuthResponse, LoginPayload, RegisterPayload, User } from '@/types';

export const authService = {
  register: (data: RegisterPayload) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register', data).then((r) => r.data.data),

  login: (data: LoginPayload) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', data).then((r) => r.data.data),

  logout: () =>
    api.post('/auth/logout').then((r) => r.data),

  getMe: () =>
    api.get<ApiResponse<User>>('/auth/me').then((r) => r.data.data),

  createUser: (data: { name: string; email?: string; password: string; phone?: string; role: 'admin' | 'member' }) =>
    api.post<ApiResponse<{ id: string; name: string; email?: string; phone?: string; role: 'admin' | 'member' }>>('/auth/users', data).then((r) => r.data.data),

  getAllUsers: () =>
    api.get<ApiResponse<{ id: string; name: string; email: string; phone?: string; avatar_url?: string; role: 'admin' | 'member'; isActive: boolean }[]>>('/auth/users').then((r) => r.data.data),

  toggleUserActive: (userId: string) =>
    api.patch<ApiResponse<{ id: string; isActive: boolean }>>(`/auth/users/${userId}/toggle-active`).then((r) => r.data.data),

  updateMessName: (name: string) =>
    api.patch<ApiResponse<{ messName: string }>>('/mess', { name }).then((r) => r.data.data),

  updateProfile: (data: { name?: string; phone?: string }) =>
    api.patch<ApiResponse<User>>('/auth/profile', data).then((r) => r.data.data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.patch('/auth/password', data).then((r) => r.data),

  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post<ApiResponse<User>>('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data.data);
  },
};
