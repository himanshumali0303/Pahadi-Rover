// Authentication service — register / login / refresh plus local session
// storage. There is no logout ENDPOINT in the supplied contract, so signing
// out only clears the locally stored tokens (documented, intentional).
//
// Token storage uses localStorage so a refresh survives reloads. The access
// token is kept in the client's memory provider as well; the refresh token is
// never placed in URLs or logs.

import client, {
  ApiError,
  setRefreshHandler,
  setTokenProvider,
} from "./client";
import {
  buildLoginPayload,
  buildRegisterPayload,
  extractTokens,
} from "./schema";

const ACCESS_KEY = "pahadi_rover.access_token";
const REFRESH_KEY = "pahadi_rover.refresh_token";

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    /* storage unavailable — session stays in memory only */
  }
}

let memoryAccess = null;

export function getAccessToken() {
  return memoryAccess ?? readStorage(ACCESS_KEY);
}

export function getRefreshToken() {
  return readStorage(REFRESH_KEY);
}

export function hasSession() {
  return Boolean(getAccessToken());
}

export function setSession({ access, refresh }) {
  memoryAccess = access ?? memoryAccess;
  writeStorage(ACCESS_KEY, access);
  if (refresh) writeStorage(REFRESH_KEY, refresh);
}

export function clearSession() {
  memoryAccess = null;
  writeStorage(ACCESS_KEY, null);
  writeStorage(REFRESH_KEY, null);
}

/** Local-only sign out — the supplied API contract has no logout endpoint. */
export const logout = clearSession;

/**
 * Registers a new account. If the backend response includes tokens the user
 * is signed in immediately (`autoSignedIn: true`); otherwise the caller should
 * send them to the login page. A registration response is NOT assumed to
 * authenticate.
 */
export const register = async (payload) => {
  const response = await client.post(
    "/api/auth/register/",
    buildRegisterPayload(payload),
    { auth: false }
  );
  const tokens = extractTokens(response.data);
  if (tokens.access) setSession(tokens);
  return { data: response.data, autoSignedIn: Boolean(tokens.access) };
};

export const login = async (payload) => {
  const response = await client.post(
    "/api/auth/login/",
    buildLoginPayload(payload),
    { auth: false, retry: false }
  );
  const tokens = extractTokens(response.data);
  if (!tokens.access) {
    throw new ApiError(
      200,
      response.data,
      "The server responded without an access token, so you cannot be signed in."
    );
  }
  setSession(tokens);
  return response.data;
};

/** POST /api/auth/refresh/ — single-flight via the client's refresh handler. */
export const refreshToken = async () => {
  const refresh = getRefreshToken();
  if (!refresh) {
    throw new ApiError(401, null, "Your session has expired. Please sign in again.");
  }
  const response = await client.post(
    "/api/auth/refresh/",
    { refresh },
    { auth: false, retry: false }
  );
  const tokens = extractTokens(response.data);
  if (!tokens.access) {
    throw new ApiError(401, response.data, "Could not refresh your session.");
  }
  // A rotating backend may return a new refresh token; keep it when it does.
  setSession({ access: tokens.access, refresh: tokens.refresh ?? refresh });
  return tokens;
};

// Wire the client: token injection + one shared refresh pipeline (all
// concurrent 401s await the same in-flight refresh request).
setTokenProvider(getAccessToken);

let inFlightRefresh = null;
setRefreshHandler(() => {
  if (!inFlightRefresh) {
    inFlightRefresh = refreshToken().finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
});
