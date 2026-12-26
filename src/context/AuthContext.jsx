import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { STORAGE_KEYS, USE_MOCK_API } from '../config/api';
import { getCurrentAdmin, loginAdmin } from '../services/api';

const AuthContext = createContext(null);

function readStoredAuth() {
  if (typeof window === 'undefined') {
    return { token: null, user: null };
  }
  try {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const rawUser = localStorage.getItem(STORAGE_KEYS.ADMIN);
    if (token && rawUser) {
      return { token, user: JSON.parse(rawUser) };
    }
  } catch {
    // Ignore corrupted storage
  }
  return { token: null, user: null };
}

export function AuthProvider({ children, isPreRendered = false }) {
  const initial = isPreRendered
    ? { token: null, user: null }
    : readStoredAuth();
  const [token, setToken] = useState(initial.token);
  const [user, setUser] = useState(initial.user);
  const [ready, setReady] = useState(!isPreRendered && (USE_MOCK_API || !initial.token));

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.ADMIN);
    setToken(null);
    setUser(null);
  }, []);

  // Verify persisted JWT against /api/auth/me (and clear stale mock tokens automatically)
  useEffect(() => {
    const stored = isPreRendered ? readStoredAuth() : initial;

    if (!stored.token) {
      setToken(null);
      setUser(null);
      setReady(true);
      return;
    }

    if (USE_MOCK_API) {
      setToken(stored.token);
      setUser(stored.user);
      setReady(true);
      return;
    }

    if (stored.token.startsWith('mock_rx_ctrl_')) {
      logout();
      setReady(true);
      return;
    }

    let cancelled = false;
    getCurrentAdmin()
      .then((profile) => {
        if (cancelled) return;
        localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(profile));
        setToken(stored.token);
        setUser(profile);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401 || err.status === 403) {
          logout();
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [isPreRendered, logout]);

  // Automatically log out if any authenticated API call returns 401
  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener('rxassure:unauthorized', onUnauthorized);
    return () => {
      window.removeEventListener('rxassure:unauthorized', onUnauthorized);
    };
  }, [logout]);

  const login = async ({ email, password }) => {
    const result = await loginAdmin({ email, password });
    localStorage.setItem(STORAGE_KEYS.TOKEN, result.token);
    localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(result.user));
    setToken(result.token);
    setUser(result.user);
    return result;
  };

  const value = useMemo(
    () => ({
      token,
      user,
      ready,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, user, ready, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
