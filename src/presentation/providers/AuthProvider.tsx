"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { tokenStorage } from "@/infrastructure/auth/token-storage";
import { httpClient } from "@/infrastructure/http/http-client";

export interface AuthUser {
  id?: string;
  email?: string;
  name?: string;
  [key: string]: unknown;
}

export interface LoginPayload {
  email?: string;
  username?: string;
  password: string;
  [key: string]: unknown;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload, redirectTo?: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

const PUBLIC_AUTH_ROUTES = ["/login", "/register", "/forgot-password"];

function extractUser(raw: unknown): AuthUser | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as { user?: AuthUser; data?: AuthUser | { user?: AuthUser } };
  if (obj.user && typeof obj.user === "object") return obj.user;
  if (obj.data && typeof obj.data === "object") {
    if (
      "user" in obj.data &&
      obj.data.user &&
      typeof obj.data.user === "object"
    ) {
      return obj.data.user;
    }
    return obj.data as AuthUser;
  }
  return obj as AuthUser;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthPage = PUBLIC_AUTH_ROUTES.some((route) =>
    pathname?.startsWith(route),
  );

  const fetchCurrentUser = useCallback(async (): Promise<AuthUser | null> => {
    const res = await httpClient.get<unknown>("/auth/me");
    const currentUser = extractUser(res);
    setUser(currentUser);
    return currentUser;
  }, []);

  const handleForcedLogout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setIsAuthenticated(false);
    if (!isAuthPage) {
      router.replace("/login");
    }
  }, [isAuthPage, router]);

  const login = useCallback(
    async (payload: LoginPayload, redirectTo = "/") => {
      setIsLoading(true);
      try {
        const res = await httpClient.post<unknown>("/auth/login", payload);
        tokenStorage.save(res);

        let currentUser: AuthUser | null = null;
        try {
          currentUser = await fetchCurrentUser();
        } catch {
          currentUser = extractUser(res);
          setUser(currentUser);
        }

        setIsAuthenticated(true);
        router.replace(redirectTo);
      } finally {
        setIsLoading(false);
      }
    },
    [fetchCurrentUser, router],
  );

  const logout = useCallback(async () => {
    try {
      await httpClient.post("/auth/logout", {});
    } catch {
      // Vẫn xóa token local nếu request logout lỗi hoặc token đã hết hạn
    } finally {
      tokenStorage.clear();
      setUser(null);
      setIsAuthenticated(false);
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    httpClient.setUnauthorizedHandler(handleForcedLogout);
  }, [handleForcedLogout]);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      setIsLoading(true);
      const token = tokenStorage.getAccessToken();

      if (!token) {
        if (!active) return;
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        if (!isAuthPage) {
          router.replace("/login");
        }
        return;
      }

      try {
        await fetchCurrentUser();
        if (!active) return;
        setIsAuthenticated(true);
        if (isAuthPage) {
          router.replace("/projects");
        }
      } catch {
        if (!active) return;
        tokenStorage.clear();
        setUser(null);
        setIsAuthenticated(false);
        if (!isAuthPage) {
          router.replace("/login");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    checkSession();
    return () => {
      active = false;
    };
  }, [pathname, isAuthPage, router, fetchCurrentUser]);

  useEffect(() => {
    const data = tokenStorage.get();
    if (!data?.expiresAt) return;

    const msLeft = data.expiresAt - Date.now();
    if (msLeft <= 0) {
      handleForcedLogout();
      return;
    }

    const timer = window.setTimeout(() => {
      handleForcedLogout();
    }, msLeft);

    return () => window.clearTimeout(timer);
  }, [pathname, isAuthenticated, handleForcedLogout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        refreshUser: fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used inside AuthProvider");
  return ctx;
}
