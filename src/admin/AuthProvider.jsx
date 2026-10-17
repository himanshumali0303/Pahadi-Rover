import { useCallback, useEffect, useMemo, useState } from "react";
import { UNAUTHORIZED_EVENT } from "@/api/client";
import { hasSession, logout as clearLocalSession } from "@/api/auth";
import { getMe } from "@/api/account";
import { AuthContext } from "./auth-context";

/**
 * Keeps the admin UI in sync with the stored session. A failed token refresh
 * anywhere in the app dispatches UNAUTHORIZED_EVENT, which signs the UI out
 * here; protected routes then bounce to the login page.
 *
 * It also resolves WHO is signed in via GET /api/auth/me/. `owner` is:
 *   null  — unknown (still loading, or the check failed — see ownerError)
 *   true  — a superuser (owner), allowed into the admin area
 *   false — an ordinary signed-in user, shown a "not an owner" screen
 *
 * The /me result is keyed to the current session so switching accounts or
 * retrying naturally re-fetches without setting state during render/effects.
 */
export function AuthProvider({ children }) {
  const [signedIn, setSignedIn] = useState(() => hasSession());
  const [sessionId, setSessionId] = useState(0);
  const [ownerNonce, setOwnerNonce] = useState(0);
  const [meState, setMeState] = useState({ key: null, owner: null, error: null });

  useEffect(() => {
    const onUnauthorized = () => setSignedIn(false);
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, []);

  const currentKey = signedIn ? `s${sessionId}.${ownerNonce}` : null;

  useEffect(() => {
    if (!signedIn) return undefined;
    let cancelled = false;
    const key = currentKey;
    getMe()
      .then((response) => {
        if (!cancelled) {
          setMeState({ key, owner: response?.data?.is_superuser === true, error: null });
        }
      })
      .catch((error) => {
        if (!cancelled) setMeState({ key, owner: null, error });
      });
    return () => {
      cancelled = true;
    };
  }, [signedIn, currentKey]);

  const resolved = signedIn && meState.key === currentKey;

  const signIn = useCallback(() => {
    setSignedIn(hasSession());
    setSessionId((n) => n + 1);
  }, []);

  const signOut = useCallback(() => {
    clearLocalSession();
    setSignedIn(false);
    setSessionId((n) => n + 1);
  }, []);

  const refreshOwner = useCallback(() => setOwnerNonce((n) => n + 1), []);

  const value = useMemo(
    () => ({
      signedIn,
      signIn,
      signOut,
      owner: resolved ? meState.owner : null,
      ownerError: resolved ? meState.error : null,
      ownerLoading: signedIn && !resolved,
      refreshOwner,
    }),
    [signedIn, signIn, signOut, resolved, meState, refreshOwner]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
