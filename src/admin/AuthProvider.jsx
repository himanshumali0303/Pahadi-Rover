import { useCallback, useEffect, useMemo, useState } from "react";
import { UNAUTHORIZED_EVENT } from "@/api/client";
import { hasSession, logout as clearLocalSession } from "@/api/auth";
import { AuthContext } from "./auth-context";

/**
 * Keeps the admin UI in sync with the stored session. A failed token refresh
 * anywhere in the app dispatches UNAUTHORIZED_EVENT, which signs the UI out
 * here; protected routes then bounce to the login page.
 */
export function AuthProvider({ children }) {
  const [signedIn, setSignedIn] = useState(() => hasSession());

  useEffect(() => {
    const onUnauthorized = () => setSignedIn(false);
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const signIn = useCallback(() => setSignedIn(hasSession()), []);

  const signOut = useCallback(() => {
    clearLocalSession();
    setSignedIn(false);
  }, []);

  const value = useMemo(
    () => ({ signedIn, signIn, signOut }),
    [signedIn, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
