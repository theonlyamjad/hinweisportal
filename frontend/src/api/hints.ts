import api from './axios';
import type { Hint } from '../types';

export const getHints = () =>
  api.get<Hint[]>('/hints').then((r) => r.data);

export const getHint = (id: number) =>
  api.get<Hint>(`/hints/${id}`).then((r) => r.data);

export interface SubmitHintResponse {
  hint: Hint;
  tracking_code: string;
  anonymous_credentials: {
    email: string;
    password: string;
  } | null;
}

export const createHint = (data: FormData) =>
  api.post<SubmitHintResponse>('/hints', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data);

export const trackHint = (tracking_code: string) =>
  api.get<Hint>(`/hints/track/${tracking_code}`).then((r) => r.data);

export const addComment = (hintId: number, content: string) =>
  api.post(`/hints/${hintId}/comments`, { content }).then((r) => r.data);