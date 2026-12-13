export interface HttpRequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  skipAuthRefresh?: boolean;
}

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly payload?: unknown
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export class HttpClient {
  private accessToken: string | null = null;
  private onUnauthorized?: () => Promise<string | null>;

  constructor(private readonly baseUrl: string) {}

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  getAccessToken() {
    return this.accessToken;
  }

  setUnauthorizedHandler(handler: () => Promise<string | null>) {
    this.onUnauthorized = handler;
  }

  private buildUrl(path: string, params?: HttpRequestOptions["params"]): string {
    const cleanBase = this.baseUrl.replace(/\/$/, "");
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(`${cleanBase}${cleanPath}`, typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") {
          url.searchParams.set(k, String(v));
        }
      });
    }
    return url.toString();
  }

  async request<T>(path: string, options: HttpRequestOptions = {}): Promise<T> {
    const { params, skipAuthRefresh, headers, ...init } = options;
    const url = this.buildUrl(path, params);

    const requestHeaders = new Headers(headers);
    if (!requestHeaders.has("Content-Type") && init.body) {
      requestHeaders.set("Content-Type", "application/json");
    }
    if (this.accessToken) {
      requestHeaders.set("Authorization", `Bearer ${this.accessToken}`);
    }

    const response = await fetch(url, {
      ...init,
      headers: requestHeaders,
      credentials: "include",
    });

    if (response.status === 401 && !skipAuthRefresh && this.onUnauthorized) {
      const refreshedToken = await this.onUnauthorized();
      if (refreshedToken) {
        return this.request<T>(path, { ...options, skipAuthRefresh: true });
      }
    }

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
      throw new HttpError(response.status, data?.message || response.statusText, data);
    }

    return (data?.data ?? data) as T;
  }

  get<T>(path: string, options?: HttpRequestOptions) {
    return this.request<T>(path, { ...options, method: "GET" });
  }

  post<T>(path: string, body?: unknown, options?: HttpRequestOptions) {
    return this.request<T>(path, {
      ...options,
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  patch<T>(path: string, body?: unknown, options?: HttpRequestOptions) {
    return this.request<T>(path, {
      ...options,
      method: "PATCH",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  put<T>(path: string, body?: unknown, options?: HttpRequestOptions) {
    return this.request<T>(path, {
      ...options,
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  delete<T>(path: string, options?: HttpRequestOptions) {
    return this.request<T>(path, { ...options, method: "DELETE" });
  }
}
