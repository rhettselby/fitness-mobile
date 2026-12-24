// Login, sign-up and login check.
// Backend: /users/api/login-jwt/, register-jwt/, check-auth-jwt/

import type { User } from '@/types';

import { api, json } from './client';

export type AuthResponse = { user: User; access: string; refresh: string };

export const login = (username: string, password: string) =>
  api<AuthResponse>('/users/api/login-jwt/', json({ username, password }));

export const register = (username: string, password: string, email: string) =>
  api<AuthResponse>('/users/api/register-jwt/', json({ username, password, email }));

export const checkAuth = () =>
  api<{ authenticated: boolean; user: User | null }>('/users/api/check-auth-jwt/');
