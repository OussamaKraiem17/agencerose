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
