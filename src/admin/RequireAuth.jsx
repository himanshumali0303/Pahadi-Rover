import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./auth-context";
import { NotOwnerNotice, OwnerError, OwnerLoading } from "./OwnerNotice";

/**
 * Route guard. Signed-in users proceed; everyone else is sent to the admin
 * login page, remembering where they were headed.
 *
 * When `requireOwner` is true (the default for the /admin area) the account is
 * additionally checked against GET /api/auth/me/: only the owner (superuser)
 * gets through — everyone else sees a "not an owner" screen. The backend still
 * enforces this server-side; this is a UX gate, not the security boundary.
 *
 * Renders `children` when provided (for wrapping a subtree), otherwise the
 * nested <Outlet />. The Cafe demo panel passes `requireOwner={false}` so any
 * signed-in user can look at it.
 */
export function RequireAuth({ children, requireOwner = true }) {
  const { signedIn, owner, ownerError, ownerLoading, signOut, refreshOwner } = useAuth();
  const location = useLocation();

  if (!signedIn) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  if (requireOwner) {
    if (ownerLoading) return <OwnerLoading />;
    if (ownerError) {
      return <OwnerError error={ownerError} onRetry={refreshOwner} onSignOut={signOut} />;
    }
    if (owner === false) {
      return <NotOwnerNotice onSignOut={signOut} />;
    }
  }

  return children ?? <Outlet />;
}
