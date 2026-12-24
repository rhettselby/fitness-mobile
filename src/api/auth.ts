// Login, sign-up, login check and account deletion.
// Backend: /users/api/login-jwt/, register-jwt/, check-auth-jwt/, delete-account-jwt/

import type { User } from '@/types';

import { api, json } from './client';

export type AuthResponse = { user: User; access: string; refresh: string };

export const login = (username: string, password: string) =>
  api<AuthResponse>('/users/api/login-jwt/', json({ username, password }));

export const register = (username: string, password: string, email: string) =>
  api<AuthResponse>('/users/api/register-jwt/', json({ username, password, email }));

export const checkAuth = () =>
  api<{ authenticated: boolean; user: User | null }>('/users/api/check-auth-jwt/');

// Permanently deletes the logged-in account. A wrong password is a 400 and too many wrong
// tries a 429, so neither is mistaken for an expired login (401).
export const deleteAccount = (password: string) =>
  api<{ success: true }>('/users/api/delete-account-jwt/', json({ password }));
