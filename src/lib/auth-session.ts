export interface LegacyTokenStorage {
  getItem(key: string): string | null;
  removeItem(key: string): void;
}

export class AuthSessionState {
  private accessToken: string | null = null;
  private refreshPromise: Promise<string> | null = null;

  getAccessToken() {
    return this.accessToken;
  }

  setAccessToken(accessToken: string) {
    this.accessToken = accessToken;
  }

  clear() {
    this.accessToken = null;
  }

  runRefresh(refresh: () => Promise<string>) {
    if (!this.refreshPromise) {
      this.refreshPromise = refresh().finally(() => {
        this.refreshPromise = null;
      });
    }

    return this.refreshPromise;
  }
}

export function takeLegacyRefreshToken(
  storage: LegacyTokenStorage,
  accessTokenKey: string,
  refreshTokenKey: string,
) {
  const refreshToken = storage.getItem(refreshTokenKey);
  storage.removeItem(accessTokenKey);
  storage.removeItem(refreshTokenKey);
  return refreshToken;
}

export async function restoreAuthenticatedSession<TUser>(
  loadUser: () => Promise<TUser>,
  loadFavorites: () => Promise<string[]>,
) {
  const currentUser = await loadUser();
  const favoriteIds = await loadFavorites().catch(() => []);

  return { currentUser, favoriteIds };
}

export function resolveApiUrl(
  configuredUrl: string | undefined,
  browserLocation?: { protocol: string; hostname: string },
) {
  if (configuredUrl?.trim()) return configuredUrl.trim().replace(/\/$/, "");

  if (browserLocation) {
    return `${browserLocation.protocol}//${browserLocation.hostname}:3000/api/v1`;
  }

  return "http://localhost:3000/api/v1";
}

export function isRefreshRotationConflict(status: number, payload: unknown) {
  return (
    status === 401 &&
    typeof payload === "object" &&
    payload !== null &&
    "code" in payload &&
    payload.code === "REFRESH_TOKEN_ROTATED"
  );
}

export function isDefinitiveAuthFailure(error: unknown) {
  if (typeof error !== "object" || error === null || !("status" in error)) {
    return false;
  }

  return error.status === 401 || error.status === 403;
}
