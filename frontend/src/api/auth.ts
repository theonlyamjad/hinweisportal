import api from './axios';
import type { User } from '../types';

interface AuthResponse {
  user: User;
  token: string;
}

export const register = (data: {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}) => api.post<AuthResponse>('/register', data).then((r) => r.data);

export const login = (data: {
  email: string;
  password: string;
}) => api.post<AuthResponse>('/login', data).then((r) => r.data);

export const logout = () => api.post('/logout');

export const me = () => api.get<User>('/me').then((r) => r.data);