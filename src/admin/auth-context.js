import { createContext, useContext } from "react";

// Session context for the admin area. The tokens themselves live in the auth
// service (src/api/auth.js); this context only tracks "signed in?".
export const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
