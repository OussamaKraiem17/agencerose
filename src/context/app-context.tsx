import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Property } from "@/lib/api";
import { isDefinitiveAuthFailure, restoreAuthenticatedSession } from "@/lib/auth-session";
import {
  clearAuthSession,
  getAccessToken,
  getCurrentUser,
  getFavoritePropertyIds,
  logoutUser,
  refreshAuthSession,
  togglePropertyFavorite,
} from "@/lib/api";

export type AuthMode = "login" | "register" | "forgot";

export interface AppUser {
  name: string;
  email: string;
  initials: string;
  isAgencyMember: boolean;
  isInternal: boolean;
  internalRole: "MANAGER" | "MODERATOR" | "FINANCE" | "ADMIN" | "SUPER_ADMIN" | null;
}

interface AppState {
  user: AppUser | null;
  isAuthLoading: boolean;
  signIn: (user: AppUser) => void;
  signOut: () => Promise<void>;
  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => Promise<void>;
  authOpen: boolean;
  authMode: AuthMode;
  openAuth: (mode?: AuthMode) => void;
  closeAuth: () => void;
  requireAuth: (action: () => void) => void;
  previewProperty: Property | null;
  setPreviewProperty: (p: Property | null) => void;
}

const AppContext = createContext<AppState | null>(null);

const FAV_KEY = "immo-congo:favorites";
const USER_KEY = "immo-congo:user";

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [previewProperty, setPreviewProperty] = useState<Property | null>(null);

  const persistFavorites = useCallback((next: string[]) => {
    setFavorites(next);
    try {
      window.localStorage.setItem(FAV_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    try {
      const rawFav = window.localStorage.getItem(FAV_KEY);
      if (rawFav) setFavorites(JSON.parse(rawFav) as string[]);
      const rawUser = window.localStorage.getItem(USER_KEY);
      if (rawUser) setUser(JSON.parse(rawUser) as AppUser);
    } catch {
      /* ignore corrupted storage */
    }

    const restoreSession = getAccessToken()
      ? Promise.resolve()
      : refreshAuthSession().then(() => undefined);

    void restoreSession
      .then(() => restoreAuthenticatedSession(getCurrentUser, getFavoritePropertyIds))
      .then(({ currentUser, favoriteIds }) => {
        if (cancelled) return;
        const name =
          `${currentUser.firstName ?? ""} ${currentUser.lastName ?? ""}`.trim() ||
          currentUser.email ||
          "Utilisateur";
        const nextUser = {
          name,
          email: currentUser.email ?? "",
          isAgencyMember: Boolean(currentUser.agentProfile?.agencyId),
          isInternal: Boolean(currentUser.isInternal),
          internalRole: currentUser.internalRole ?? null,
          initials: name
            .split(/\s+/)
            .map((part: string) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase(),
        };
        setUser(nextUser);
        setIsAuthLoading(false);
        persistFavorites(favoriteIds);
        window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (isDefinitiveAuthFailure(error)) {
          clearAuthSession();
          setUser(null);
          setFavorites([]);
          window.localStorage.removeItem(USER_KEY);
          window.localStorage.removeItem(FAV_KEY);
        }
        setIsAuthLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [persistFavorites]);

  const signIn = useCallback(
    (next: AppUser) => {
      setUser(next);
      setAuthOpen(false);
      try {
        window.localStorage.setItem(USER_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      void getFavoritePropertyIds()
        .then(persistFavorites)
        .catch(() => persistFavorites([]));
    },
    [persistFavorites],
  );

  const signOut = useCallback(async () => {
    await logoutUser().catch(() => clearAuthSession());
    setUser(null);
    persistFavorites([]);
    try {
      window.localStorage.removeItem(USER_KEY);
      window.localStorage.removeItem(FAV_KEY);
    } catch {
      /* storage unavailable */
    }
  }, [persistFavorites]);

  const openAuth = useCallback((mode: AuthMode = "login") => {
    setAuthMode(mode);
    setAuthOpen(true);
  }, []);

  const value = useMemo<AppState>(
    () => ({
      user,
      isAuthLoading,
      signIn,
      signOut,
      favorites,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite: async (id) => {
        const previous = favorites;
        const optimistic = favorites.includes(id)
          ? favorites.filter((favoriteId) => favoriteId !== id)
          : [...favorites, id];
        persistFavorites(optimistic);
        try {
          await togglePropertyFavorite(id);
        } catch (error) {
          persistFavorites(previous);
        }
      },
      authOpen,
      authMode,
      openAuth,
      closeAuth: () => setAuthOpen(false),
      requireAuth: (action) => {
        if (user) action();
        else openAuth("login");
      },
      previewProperty,
      setPreviewProperty,
    }),
    [
      user,
      isAuthLoading,
      favorites,
      authOpen,
      authMode,
      previewProperty,
      signIn,
      signOut,
      openAuth,
      persistFavorites,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
