// Shares the logged-in user, login and logout with every screen.

import { useQueryClient } from '@tanstack/react-query';
import { createContext, type PropsWithChildren, use, useEffect, useState } from 'react';

import * as authApi from '@/api/auth';
import { setSignedOutHandler } from '@/api/client';
import { tokenStorage } from '@/lib/tokenStorage';
import type { User } from '@/types';

type AuthValue = {
  user: User | null;
  // True until the saved login has been checked at startup.
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, email: string) => Promise<void>;
  logout: () => Promise<void>;
  // Deletes the account for good, then logs out. Throws if the password is wrong.
  deleteAccount: (password: string) => Promise<void>;
  // True after an account deletion, so the login screen can confirm it.
  accountDeleted: boolean;
};

const AuthContext = createContext<AuthValue | null>(null);

export function useAuth() {
  const value = use(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>');
  return value;
}

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accountDeleted, setAccountDeleted] = useState(false);

  // Restore the saved login when the app starts.
  useEffect(() => {
    // The API client calls this when the backend rejects the refresh token.
    setSignedOutHandler(() => setUser(null));

    (async () => {
      const saved = await tokenStorage.getUser();
      if (saved) {
        try {
          const { authenticated, user: current } = await authApi.checkAuth();
          if (authenticated && current) setUser(current);
          else await tokenStorage.clear();
        } catch {
          setUser(saved); // backend unreachable: stay logged in with the saved user
        }
      }
      setIsLoading(false);
    })();

    return () => setSignedOutHandler(null);
  }, []);

  const startSession = async ({ user: next, access, refresh }: authApi.AuthResponse) => {
    await tokenStorage.setTokens(access, refresh);
    await tokenStorage.setUser(next);
    setAccountDeleted(false);
    setUser(next);
  };

  const endSession = async () => {
    await tokenStorage.clear();
    queryClient.clear(); // don't show the next user this one's cached data
    setUser(null);
  };

  const value: AuthValue = {
    user,
    isLoading,
    accountDeleted,
    login: async (username, password) => startSession(await authApi.login(username, password)),
    register: async (username, password, email) =>
      startSession(await authApi.register(username, password, email)),
    logout: endSession,
    deleteAccount: async (password) => {
      await authApi.deleteAccount(password);
      setAccountDeleted(true);
      await endSession();
    },
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}
