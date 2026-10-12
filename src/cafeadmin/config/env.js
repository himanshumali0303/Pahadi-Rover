// Central runtime configuration for the Cafe Management panel.
//
// Provider selection is the ONLY switch between mock data and a real backend:
//   VITE_CAFE_DATA_PROVIDER = "mock" (default) | "api"
//   VITE_CAFE_API_BASE_URL  = e.g. "http://localhost:3000/api" (api mode only)
//   VITE_CAFE_MOCK_LATENCY  = simulated latency in ms for mock mode (default 250)
//
// The names are namespaced with `CAFE_` so they never collide with the public
// site's VITE_API_BASE_URL. Never put secrets in frontend env variables.

export const DATA_PROVIDER = String(
    import.meta.env?.VITE_CAFE_DATA_PROVIDER ?? "mock"
).toLowerCase();

export const CAFE_API_BASE_URL = String(
    import.meta.env?.VITE_CAFE_API_BASE_URL ?? ""
).replace(/\/+$/, "");

export const MOCK_LATENCY = Number(
    import.meta.env?.VITE_CAFE_MOCK_LATENCY ?? 250
);

export function isApiMode() {
    return DATA_PROVIDER === "api";
}
