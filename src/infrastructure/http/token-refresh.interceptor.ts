import { HttpClient } from "./http-client";

export function attachTokenRefreshInterceptor(
  client: HttpClient,
  refreshFn: () => Promise<string | null>
) {
  let inflightRefresh: Promise<string | null> | null = null;

  client.setUnauthorizedHandler(async () => {
    if (!inflightRefresh) {
      inflightRefresh = refreshFn().finally(() => {
        inflightRefresh = null;
      });
    }
    const newToken = await inflightRefresh;
    client.setAccessToken(newToken);
    return newToken;
  });
}
