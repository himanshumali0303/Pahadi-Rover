// Public, read-only rooms.
//
// The customer-facing rooms are served by an unauthenticated endpoint that
// already nests every room's facilities and images, so a single request yields
// the whole listing. Detail is fetched by room SLUG (GET /api/rooms/<slug>/);
// the numeric id is NOT a valid detail key on this backend.
//
// IMPORTANT — CORS: the endpoint is served WITHOUT an `Access-Control-Allow-
// Origin` header (verified against https://api.saharantechverse.com), so a
// browser cannot call it cross-origin directly. By default we therefore request
// it same-origin and let the Vite dev server / `vite preview` proxy it to the
// API host (see vite.config.js), where CORS does not apply. Deployments serving
// a static build must either:
//   * reverse-proxy `/api/rooms/...` to this host, or
//   * set VITE_ROOMS_API_BASE_URL to the absolute endpoint once the backend
//     sends CORS headers for the site's origin.
// Image URLs are absolute, so <img> display itself is not CORS-affected.
// The fetch deliberately bypasses src/api/client: that wrapper refuses to run
// without VITE_API_BASE_URL, which is unrelated to this public endpoint.

import { ApiError } from "./client.js";
import { extractList, mapRoomRecord } from "./normalize.js";

// Same-origin path — proxied by Vite to the API host below in dev/preview.
const ROOMS_PATH = "/api/rooms/";
// The absolute endpoint, used when an override is set explicitly.
const ROOMS_HOST = "https://api.saharantechverse.com";

export const ROOMS_API_URL =
  String(import.meta.env?.VITE_ROOMS_API_BASE_URL ?? "").trim() || ROOMS_PATH;

/** The list origin without a trailing slash, for building the detail URL. */
const ROOMS_API_ORIGIN = ROOMS_API_URL.replace(/\/+$/, "");

/** True for the shapes we know how to read: a bare array or a paged { results }. */
function isRoomsBody(payload) {
  if (Array.isArray(payload)) return true;
  return Boolean(payload) && typeof payload === "object" && Array.isArray(payload.results);
}

/**
 * Keeps only rooms the property has explicitly published. A missing/garbage
 * `is_active` flag counts as NOT active, so an unpublished room is never shown.
 */
export function selectActiveRooms(rooms) {
  return (Array.isArray(rooms) ? rooms : []).filter((room) => room.isActive === true);
}

/** Public rooms payload -> the active room records a customer should see. */
export function mapRoomFeed(payload) {
  return selectActiveRooms(extractList({ data: payload }).results.map(mapRoomRecord));
}

/** Serialises the (backend-shaped) filter params onto the list URL. */
export function buildRoomsUrl(params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  if (!qs) return ROOMS_API_URL;
  return `${ROOMS_API_URL}${ROOMS_API_URL.includes("?") ? "&" : "?"}${qs}`;
}

/**
 * GET the public room list -> the active rooms a customer should see. Filters
 * are applied server-side (the API honours bedrooms / bathrooms / max_guests /
 * min_price / max_price). Rejects with an `ApiError` (display-safe message) on a
 * network failure, a non-2xx response, an unreadable body or an unexpected shape.
 */
export async function getPublicRooms(params = {}) {
  const url = buildRoomsUrl(params);
  let response;
  try {
    response = await fetch(url, { headers: { Accept: "application/json" } });
  } catch (error) {
    console.error(`[rooms] could not reach ${url}`, error);
    throw new ApiError(
      0,
      null,
      "Could not reach the rooms right now. Check your connection and try again."
    );
  }

  if (!response.ok) {
    console.error(`[rooms] ${url} responded with status ${response.status}`);
    throw new ApiError(
      response.status,
      null,
      "The rooms are temporarily unavailable. Please try again in a moment."
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    console.error(`[rooms] ${url} returned invalid JSON`, error);
    throw new ApiError(
      response.status,
      null,
      "We could not read the rooms. Please try again in a moment."
    );
  }

  if (!isRoomsBody(payload)) {
    console.error(
      `[rooms] unexpected response shape from ${ROOMS_HOST}: ${Object.prototype.toString.call(payload)}`
    );
    throw new ApiError(
      response.status,
      null,
      "We received an unexpected response from the rooms. Please try again in a moment."
    );
  }

  return mapRoomFeed(payload);
}

/**
 * GET one room by slug -> the mapped room, or null when the room is not
 * published. Rejects with an `ApiError` (status 404 when the room does not
 * exist) on any failure, so the caller can tell "not found" from "error".
 */
export async function getPublicRoom(slug) {
  const identifier = String(slug ?? "").trim();
  if (!identifier) {
    throw new ApiError(404, null, "We couldn't find that room.");
  }
  const url = `${ROOMS_API_ORIGIN}/${encodeURIComponent(identifier)}/`;

  let response;
  try {
    response = await fetch(url, { headers: { Accept: "application/json" } });
  } catch (error) {
    console.error(`[rooms] could not reach ${url}`, error);
    throw new ApiError(
      0,
      null,
      "Could not reach this room right now. Check your connection and try again."
    );
  }

  if (response.status === 404) {
    throw new ApiError(404, null, "We couldn't find that room.");
  }

  if (!response.ok) {
    console.error(`[rooms] ${url} responded with status ${response.status}`);
    throw new ApiError(
      response.status,
      null,
      "This room is temporarily unavailable. Please try again in a moment."
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    console.error(`[rooms] ${url} returned invalid JSON`, error);
    throw new ApiError(
      response.status,
      null,
      "We could not read this room. Please try again in a moment."
    );
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    console.error(
      `[rooms] unexpected detail shape from ${ROOMS_HOST}: ${Object.prototype.toString.call(payload)}`
    );
    throw new ApiError(
      response.status,
      null,
      "We received an unexpected response for this room. Please try again in a moment."
    );
  }

  const room = mapRoomRecord(payload);
  return room.isActive ? room : null;
}
