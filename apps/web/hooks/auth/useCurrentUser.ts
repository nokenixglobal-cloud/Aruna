//======================================
// apps/web/hooks/auth/useCurrentUser.ts
//======================================

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  getCurrentUser,
  logoutUser,
} from "@/lib/api/auth";

import type { AuthUser } from "@/types/auth";

interface UseCurrentUserOptions {
  enabled?: boolean;
}

export function useCurrentUser(
  options: UseCurrentUserOptions = {}
) {
  const {
    enabled = true,
  } = options;

  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [loading, setLoading] =
    useState(enabled);

  const [isLoggedIn, setIsLoggedIn] =
    useState(false);

  const fetchUser = useCallback(async () => {
    if (!enabled) {
      setUser(null);
      setIsLoggedIn(false);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const result = await getCurrentUser();

      if (result.user?.id) {
        setUser(result.user);
        setIsLoggedIn(true);
      } else {
        setUser(null);
        setIsLoggedIn(false);
      }
    } catch {
      setUser(null);
      setIsLoggedIn(false);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setIsLoggedIn(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return {
    user,
    isLoggedIn,
    loading,
    fetchUser,
    logout,
  };
}