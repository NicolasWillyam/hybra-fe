"use client";

import React, { createContext, useCallback, useEffect, useState } from "react";
import { User } from "@/domain/entities/user.entity";
import { LoginInput } from "@/domain/repositories/auth.repository";
import { container } from "@/infrastructure/config/container";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const me = await container.useCases.getCurrentUser.execute();
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (input: LoginInput) => {
    const res = await container.useCases.login.execute(input);
    setUser(res.user);
  }, []);

  const logout = useCallback(async () => {
    await container.useCases.logout.execute();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
