import api from './axios';
import type { Hint, HintStatus, PaginatedResponse, User } from '../types';

export const adminGetHints = (params?: { status?: HintStatus; category?: string }) =>
  api.get<PaginatedResponse<Hint>>('/admin/hints', { params }).then((r) => r.data);

export const adminGetHint = (id: number) =>
  api.get<Hint>(`/admin/hints/${id}`).then((r) => r.data);

export const adminUpdateStatus = (id: number, data: { status: HintStatus; note?: string }) =>
  api.patch<Hint>(`/admin/hints/${id}/status`, data).then((r) => r.data);

export const adminAddComment = (id: number, data: { content: string; is_internal: boolean }) =>
  api.post(`/admin/hints/${id}/comments`, data).then((r) => r.data);

export const adminGetUsers = () =>
  api.get<PaginatedResponse<User>>('/admin/users').then((r) => r.data);

export const adminUpdateRole = (id: number, role: 'admin' | 'reporter') =>
  api.patch<User>(`/admin/users/${id}/role`, { role }).then((r) => r.data);

export const adminRevealIdentity = (id: number) =>
  api.post<{ name: string; email: string }>(`/admin/hints/${id}/reveal-identity`)
    .then((r) => r.data);