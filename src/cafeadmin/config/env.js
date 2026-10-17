// Central runtime configuration for the Cafe Management panel.
//
// THIS PANEL RUNS ON MOCK DATA ONLY. Its API mode is intentionally disabled:
// the backend this project talks to has no matching endpoints (there is no
// `Cafe` model, no `/api/cafes`, `/api/categories` or `/api/menu-items`), so
// wiring it to a real backend would 404 everywhere. The real, working admin
// area is the `/admin` area (gallery, testimonials, café categories/items and
// rooms). A user assigned to this panel should be pointed there.
//
//   VITE_CAFE_MOCK_LATENCY  = simulated latency in ms for mock mode (default 250)
//
// The names are namespaced with `CAFE_` so they never collide with the public
// site's VITE_API_BASE_URL. Never put secrets in frontend env variables.

export const DATA_PROVIDER = "mock";

// Kept for the sidebar's "Mock/API data" badge, but API mode can never turn on.
export const API_MODE_ENABLED = false;

export const CAFE_API_BASE_URL = "";

export const MOCK_LATENCY = Number(
    import.meta.env?.VITE_CAFE_MOCK_LATENCY ?? 250
);

/** Always false — see the note above. Kept as a function for existing callers. */
export function isApiMode() {
    return API_MODE_ENABLED;
}
