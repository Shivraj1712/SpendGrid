import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  getProfile,
  loginUser,
  logoutUser,
  registerUser,
  updatePassword,
  updateProfile,
} from "../api/auth";
import { setUnauthorizedHandler } from "../api/client";

const AuthContext = createContext(null);

function normalizeProfile(raw) {
  if (!raw) return null;

  const categoryStats = Array.isArray(raw.category_stats)
    ? raw.category_stats.map((item) => ({
        category: String(item.category || "others").toLowerCase(),
        total_amount: Number(item.total_amount ?? item.amount ?? 0),
        count: item.count !== undefined && item.count !== null ? Number(item.count) : null,
      }))
    : [];

  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    created_at: raw.created_at,
    updated_at: raw.updated_at ?? null,
    category_stats: categoryStats,
    total_stats: {
      total_amount: Number(raw.total_stats?.total_amount ?? 0),
      no_of_expenses: Number(raw.total_stats?.no_of_expenses ?? 0),
    },
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearAuth = useCallback(() => {
    setUser(null);
    setProfile(null);
  }, []);

  const refreshProfile = useCallback(async (config = {}) => {
    const res = await getProfile(config);
    const normalized = normalizeProfile(res?.data);
    if (normalized) {
      setProfile(normalized);
      setUser({
        id: normalized.id,
        name: normalized.name,
        email: normalized.email,
        created_at: normalized.created_at,
        updated_at: normalized.updated_at,
      });
    }
    return normalized;
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearAuth);
    return () => setUnauthorizedHandler(null);
  }, [clearAuth]);

  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      try {
        const res = await getProfile({ skipAuthRedirect: true });
        if (!active) return;
        const normalized = normalizeProfile(res?.data);
        if (normalized) {
          setProfile(normalized);
          setUser({
            id: normalized.id,
            name: normalized.name,
            email: normalized.email,
            created_at: normalized.created_at,
            updated_at: normalized.updated_at,
          });
        }
      } catch {
        if (active) {
          clearAuth();
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    hydrateSession();
    return () => {
      active = false;
    };
  }, [clearAuth]);

  const login = useCallback(
    async ({ email, password }) => {
      const res = await loginUser({ email, password });
      if (res?.user) {
        setUser(res.user);
      }
      try {
        await refreshProfile({ skipAuthRedirect: true });
      } catch {
        // Keep the user state from login if profile stats fetch encounters a transient error.
      }
      return res;
    },
    [refreshProfile]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const res = await registerUser({ name, email, password });
      if (res?.user) {
        setUser(res.user);
      }
      try {
        await refreshProfile({ skipAuthRedirect: true });
      } catch {
        // Keep the user state from registration if profile stats fetch encounters a transient error.
      }
      return res;
    },
    [refreshProfile]
  );

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      clearAuth();
    }
  }, [clearAuth]);

  const updateProfileDetails = useCallback(async ({ name, email }) => {
    const res = await updateProfile({ name, email });
    const updated = res?.data;
    if (updated) {
      setUser((prev) => (prev ? { ...prev, name: updated.name, email: updated.email } : prev));
      setProfile((prev) =>
        prev ? { ...prev, name: updated.name, email: updated.email } : prev
      );
    }
    return res;
  }, []);

  const changePassword = useCallback(async ({ password }) => {
    return updatePassword({ password });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshProfile,
        updateProfileDetails,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

