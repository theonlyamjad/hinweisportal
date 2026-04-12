import api from './axios';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  read_at: string | null;
  created_at: string;
}

export const getNotifications = () =>
  api.get<Notification[]>('/notifications').then((r) => r.data);

export const markRead = (id: number) =>
  api.patch(`/notifications/${id}/read`).then((r) => r.data);

export const markAllRead = () =>
  api.patch('/notifications/read-all').then((r) => r.data);