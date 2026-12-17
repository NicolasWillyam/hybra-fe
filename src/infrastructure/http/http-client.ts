// src/infrastructure/http/http-client.ts
import { tokenStorage } from "@/infrastructure/auth/token-storage";

export type RefreshTokenHandler = () => Promise<string | null>;
export type UnauthorizedHandler = () => void;

export class HttpClient {
  private readonly baseUrl: string;
  private isRefreshing = false;
  private refreshSubscribers: Array<(newToken: string | null) => void> = [];
  private refreshHandler: RefreshTokenHandler | null = null;
  private unauthorizedHandler: UnauthorizedHandler | null = null;

  constructor(baseUrl?: string) {
    this.baseUrl =
      baseUrl ??
      process.env.NEXT_PUBLIC_API_URL ??
      process.env.NEXT_PUBLIC_API_BASE_URL ??
      "http://localhost:3001/api/v1";
  }

  public setRefreshHandler(handler: RefreshTokenHandler) {
    this.refreshHandler = handler;
  }

  public setUnauthorizedHandler(handler: UnauthorizedHandler) {
    this.unauthorizedHandler = handler;
  }

  private subscribeTokenRefresh(cb: (token: string | null) => void) {
    this.refreshSubscribers.push(cb);
  }

  private notifySubscribers(token: string | null) {
    this.refreshSubscribers.forEach((cb) => cb(token));
    this.refreshSubscribers = [];
  }

  private async defaultRefresh(): Promise<string | null> {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) return null;

    const res = await fetch(`${this.baseUrl}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) return null;

    const data = await res.json();
    const nextAccessToken: string | undefined =
      data.accessToken ?? data.data?.accessToken;
    const nextRefreshToken: string | undefined =
      data.refreshToken ?? data.data?.refreshToken ?? refreshToken;
    const expiresIn: number | undefined =
      data.expiresIn ?? data.data?.expiresIn;

    if (!nextAccessToken) return null;

    tokenStorage.set({
      accessToken: nextAccessToken,
      refreshToken: nextRefreshToken,
      expiresAt: expiresIn ? Date.now() + expiresIn * 1000 : undefined,
    });

    return nextAccessToken;
  }

  public forceLogout() {
    tokenStorage.clear();
    this.unauthorizedHandler?.();
  }

  public async request<T>(
    path: string,
    init: RequestInit = {},
    isRetry = false,
  ): Promise<T> {
    const accessToken = tokenStorage.getAccessToken();
    const headers = new Headers(init.headers);

    if (!headers.has("Content-Type") && !(init.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }

    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers,
    });

    if (
      response.status === 401 &&
      !isRetry &&
      !path.includes("/auth/refresh")
    ) {
      if (this.isRefreshing) {
        return new Promise<T>((resolve, reject) => {
          this.subscribeTokenRefresh(async (newToken) => {
            if (!newToken) {
              reject(new Error("Session expired"));
              return;
            }
            try {
              resolve(await this.request<T>(path, init, true));
            } catch (err) {
              reject(err);
            }
          });
        });
      }

      this.isRefreshing = true;
      try {
        const newToken = this.refreshHandler
          ? await this.refreshHandler()
          : await this.defaultRefresh();

        this.notifySubscribers(newToken);

        if (!newToken) {
          this.forceLogout();
          throw new Error("Refresh token expired");
        }

        return this.request<T>(path, init, true);
      } catch (error) {
        this.notifySubscribers(null);
        this.forceLogout();
        throw error;
      } finally {
        this.isRefreshing = false;
      }
    }

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      throw new Error(errorBody || `HTTP ${response.status}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  get<T>(path: string, init?: RequestInit) {
    return this.request<T>(path, { ...init, method: "GET" });
  }

  post<T>(path: string, body?: unknown, init?: RequestInit) {
    return this.request<T>(path, {
      ...init,
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  patch<T>(path: string, body?: unknown, init?: RequestInit) {
    return this.request<T>(path, {
      ...init,
      method: "PATCH",
      body: JSON.stringify(body),
    });
  }

  put<T>(path: string, body?: unknown, init?: RequestInit) {
    return this.request<T>(path, {
      ...init,
      method: "PUT",
      body: JSON.stringify(body),
    });
  }

  delete<T>(path: string, init?: RequestInit) {
    return this.request<T>(path, { ...init, method: "DELETE" });
  }
}

export const httpClient = new HttpClient();
