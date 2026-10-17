import client from "./client";

// GET /api/auth/me/ — the authenticated account. The backend exposes this so
// the client can tell an owner (is_superuser) from an ordinary signed-in user;
// the admin area only makes sense for owners, and the backend enforces this
// server-side regardless.
export const getMe = () => client.get("/api/auth/me/");
