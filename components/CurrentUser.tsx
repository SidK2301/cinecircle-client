"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ApiError } from "../services/api";
import { getSession, type SessionUser } from "../services/users";

type CurrentUser = {
  user: SessionUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
};

const CurrentUserContext = createContext<CurrentUser | null>(null);

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);
  const refresh = useCallback(async () => {
    const id = ++requestId.current;
    try {
      const session = await getSession();
      if (id === requestId.current) setUser(session);
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) throw error;
      if (id === requestId.current) setUser(null);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh().catch(() => undefined);
  }, [refresh]);

  return <CurrentUserContext.Provider value={{ user, loading, refresh }}>{children}</CurrentUserContext.Provider>;
}

export function useCurrentUser() {
  const value = useContext(CurrentUserContext);
  if (!value) throw new Error("useCurrentUser requires CurrentUserProvider");
  return value;
}
