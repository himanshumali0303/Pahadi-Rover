// Central API client for the Pahadi Rovers backend.
//
// A small fetch-based wrapper (deliberately dependency-free) that mirrors the
// axios-style surface the service modules are written against:
//   client.get(url, config)  -> resolves { data, status }
//   client.post/patch/delete -> same
// Failures reject with an `ApiError` carrying `error.response = { status, data }`
// so callers can read server-side validation messages exactly as they would
// with axios.
//
// Authentication contract (assumed — the backend was not available to inspect,
// see src/api/schema.js): JWT access/refresh tokens. The access token is sent
// as `Authorization: Bearer <token>`. On a 401 the client attempts a single
// token refresh (single-flight, one retry per request) and replays the
// original request; if the refresh fails the session is cleared and a
// `pahadi:unauthorized` event is dispatched so the app can redirect to login.
// There is no retry loop: a replayed request that 401s again is surfaced as-is.

export const UNAUTHORIZED_EVENT = "pahadi:unauthorized";

export class ApiError extends Error {
  constructor(status, data, message) {
    super(message || `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.response = { status, data };
  }
}

const BASE_URL = String(import.meta.env?.VITE_API_BASE_URL ?? "").replace(
  /\/+$/,
  ""
);

export function isApiConfigured() {
  return Boolean(BASE_URL);
}

/** Resolves a possibly-relative media path against the configured API origin. */
export function mediaUrl(path) {
  if (!path || typeof path !== "string") return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return path;
  if (!BASE_URL) return path;
  try {
    return new URL(path, `${BASE_URL}/`).href;
  } catch {
    return path;
  }
}

// Injected by src/api/auth.js — keeps the client free of imports that would
// form a cycle with the auth service.
let tokenProvider = null;
let refreshHandler = null;

export function setTokenProvider(fn) {
  tokenProvider = fn;
}

export function setRefreshHandler(fn) {
  refreshHandler = fn;
}

export function notifyUnauthorized() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  }
}

/** Flattens DRF-style error payloads ({ field: [msgs] } | { detail } | str) into one readable message. */
function flattenError(data, fieldPrefix = "") {
  if (data == null) return [];
  if (typeof data === "string") {
    const text = data.trim();
    if (!text) return [];
    return [fieldPrefix ? `${fieldPrefix}: ${text}` : text];
  }
  if (Array.isArray(data)) {
    return data.flatMap((entry) => flattenError(entry, fieldPrefix));
  }
  if (typeof data === "object") {
    return Object.entries(data).flatMap(([key, value]) =>
      flattenError(value, key === "detail" || key === "non_field_errors" ? "" : fieldPrefix ? `${fieldPrefix}.${key}` : key)
    );
  }
  return [];
}

/** A single human-readable message for an ApiError (or anything else thrown). */
export function errorMessage(error) {
  if (!error) return "Something went wrong. Please try again.";
  if (error instanceof ApiError) {
    if (error.status === 0) return error.message;
    const flat = flattenError(error.response?.data);
    if (flat.length) return flat.join(" · ");
    if (error.status === 401) return "Your session has expired. Please sign in again.";
    if (error.status === 403) return "You do not have permission to do that.";
    if (error.status === 404) return "That record could not be found.";
    if (error.status >= 500) return "The server had a problem. Please try again.";
    return error.message;
  }
  return error.message || "Something went wrong. Please try again.";
}

/**
 * Per-field server validation messages, shaped { field: message } for
 * rendering next to inputs. Non-field errors land under `_`.
 */
export function fieldErrors(error) {
  const data = error instanceof ApiError ? error.response?.data : null;
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};
  const out = {};
  for (const [key, value] of Object.entries(data)) {
    if (key === "detail" || key === "non_field_errors") {
      const flat = flattenError(value);
      if (flat.length) out._ = flat.join(" · ");
      continue;
    }
    const flat = flattenError(value);
    if (flat.length) out[key] = flat.join(" · ");
  }
  return out;
}

function buildUrl(url, params) {
  const full = /^https?:\/\//i.test(url) ? url : `${BASE_URL}${url}`;
  if (!params) return full;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `${full}${full.includes("?") ? "&" : "?"}${qs}` : full;
}

async function parseBody(response) {
  const type = response.headers?.get?.("content-type") ?? "";
  if (response.status === 204) return null;
  if (type.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  try {
    const text = await response.text();
    return text || null;
  } catch {
    return null;
  }
}

async function request(method, url, config = {}) {
  const {
    data,
    params,
    headers = {},
    auth = true,
    retry = true,
  } = config;

  if (!isApiConfigured()) {
    throw new ApiError(
      0,
      null,
      "The API is not configured. Set VITE_API_BASE_URL to point at the backend."
    );
  }

  const init = {
    method,
    headers: { Accept: "application/json", ...headers },
  };

  if (auth && tokenProvider) {
    const token = tokenProvider();
    if (token) init.headers.Authorization = `Bearer ${token}`;
  }

  if (data !== undefined) {
    if (data instanceof FormData) {
      // Let the browser set the multipart boundary itself.
      init.body = data;
    } else {
      init.body = JSON.stringify(data);
      init.headers["Content-Type"] = "application/json";
    }
  }

  let response;
  try {
    response = await fetch(buildUrl(url, params), init);
  } catch {
    throw new ApiError(
      0,
      null,
      "Could not reach the server. Check your connection and that the backend is running."
    );
  }

  const body = await parseBody(response);

  if (response.ok) {
    return { data: body, status: response.status };
  }

  // One refresh + one replay per request; never loop.
  if (response.status === 401 && auth && retry && refreshHandler && url !== "/api/auth/refresh/") {
    try {
      await refreshHandler();
    } catch (refreshError) {
      notifyUnauthorized();
      throw refreshError instanceof ApiError
        ? refreshError
        : new ApiError(401, body, "Your session has expired. Please sign in again.");
    }
    return request(method, url, { ...config, retry: false });
  }

  throw new ApiError(response.status, body);
}

const client = {
  request,
  get: (url, config) => request("GET", url, config),
  post: (url, data, config) => request("POST", url, { ...config, data }),
  patch: (url, data, config) => request("PATCH", url, { ...config, data }),
  put: (url, data, config) => request("PUT", url, { ...config, data }),
  delete: (url, config) => request("DELETE", url, config),
};

export default client;
