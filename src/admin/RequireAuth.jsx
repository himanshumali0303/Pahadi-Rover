import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./auth-context";

/**
 * Route guard: signed-in users see the Outlet; everyone else is sent to the
 * admin login page, remembering where they were headed so login can return
 * them there. (The backend's authorization model is unconfirmed — this is a
 * client-side gate keyed on having a session token.)
 */
export function RequireAuth() {
  const { signedIn } = useAuth();
  const location = useLocation();

  if (!signedIn) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }
  return <Outlet />;
}