// Public, read-only cafe menu.
//
// The customer menu is served by a dedicated, unauthenticated endpoint that
// already returns every category with its items nested inside, so a single
// request yields the whole menu.
//
// IMPORTANT — CORS: the endpoint is served WITHOUT an `Access-Control-Allow-
// Origin` header (verified against https://api.saharantechverse.com with and
// without an Origin header), so a browser cannot call it cross-origin
// directly. By default we therefore request it same-origin and let the Vite dev
// server / `vite preview` proxy it to the API host (see vite.config.js), where
// CORS does not apply. Deployments serving a static build must either:
//   * reverse-proxy `/api/cafe/...` to this host, or
//   * set VITE_CAFEMENU_API_BASE_URL to the absolute endpoint once the backend
//     sends CORS headers for the site's origin.
// The fetch deliberately bypasses src/api/client: that wrapper refuses to run
// without VITE_API_BASE_URL, which is unrelated to this public menu endpoint.

import { ApiError } from "./client.js";
import { mapCafeMenu, selectVisibleMenu } from "./normalize.js";

// Same-origin path — proxied by Vite to the API host below in dev/preview.
const MENU_PATH = "/api/cafe/categories/?format=json";
// The absolute endpoint, used when an override is set explicitly.
const MENU_HOST = "https://api.saharantechverse.com";

export const CAFE_MENU_URL =
  String(import.meta.env?.VITE_CAFEMENU_API_BASE_URL ?? "").trim() || MENU_PATH;

/** True for the shapes we know how to read: a bare array or a paged { results }. */
function isMenuList(payload) {
  if (Array.isArray(payload)) return true;
  return Boolean(payload) && typeof payload === "object" && Array.isArray(payload.results);
}

/**
 * GET the public menu -> the active categories/items a customer should see.
 * Rejects with an `ApiError` (message suitable for display) on a network
 * failure, a non-2xx response, an unreadable body or an unexpected shape.
 * Diagnostics go to the console for developers; customers only ever see the
 * friendly message.
 */
export async function getCafeMenu() {
  let response;
  try {
    response = await fetch(CAFE_MENU_URL, {
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    console.error(`[cafe-menu] could not reach ${CAFE_MENU_URL}`, error);
    throw new ApiError(
      0,
      null,
      "Could not reach the menu right now. Check your connection and try again."
    );
  }

  if (!response.ok) {
    console.error(`[cafe-menu] ${CAFE_MENU_URL} responded with status ${response.status}`);
    throw new ApiError(
      response.status,
      null,
      "The menu is temporarily unavailable. Please try again in a moment."
    );
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    console.error(`[cafe-menu] ${CAFE_MENU_URL} returned invalid JSON`, error);
    throw new ApiError(
      response.status,
      null,
      "We could not read the menu. Please try again in a moment."
    );
  }

  if (!isMenuList(payload)) {
    console.error(
      `[cafe-menu] unexpected response shape from ${MENU_HOST}: ${Object.prototype.toString.call(payload)}`
    );
    throw new ApiError(
      response.status,
      null,
      "We received an unexpected response from the menu. Please try again in a moment."
    );
  }

  return selectVisibleMenu(mapCafeMenu(payload));
}
