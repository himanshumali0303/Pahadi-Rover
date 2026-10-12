// Minimal HTTP client for the Cafe panel's API mode.
//
// Intentionally separate from src/api/client.js (which belongs to the public
// site and implements its own auth/refresh flow). This client is deliberately
// small: it resolves the base URL, serializes JSON, and maps HTTP failures onto
// the shared error taxonomy so pages behave identically in mock and API mode.
//
// Auth: no token provider is wired by default. If the backend needs a bearer
// token, call setAuthTokenProvider(() => token) once at startup.

import { CAFE_API_BASE_URL } from "../../config/env.js";
import { ApiError, NetworkError } from "../errors.js";

let tokenProvider = null;

export function setAuthTokenProvider(fn) {
    tokenProvider = typeof fn === "function" ? fn : null;
}

export function isConfigured() {
    return Boolean(CAFE_API_BASE_URL);
}

function buildUrl(path, params) {
    const base = CAFE_API_BASE_URL;
    const full = /^https?:\/\//i.test(path) ? path : `${base}${path.startsWith("/") ? path : `/${path}`}`;
    if (!params) return full;
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === "") continue;
        query.set(key, String(value));
    }
    const qs = query.toString();
    if (!qs) return full;
    return `${full}${full.includes("?") ? "&" : "?"}${qs}`;
}

async function parseBody(response) {
    if (response.status === 204) return null;
    const type = response.headers?.get?.("content-type") ?? "";
    try {
        if (type.includes("application/json")) return await response.json();
        const text = await response.text();
        return text || null;
    } catch {
        return null;
    }
}

/** Non-2xx response -> ApiError holding the parsed payload. */
export async function request(method, path, { data, params, signal } = {}) {
    if (!isConfigured()) {
        throw new NetworkError(
            "The cafe API is not configured. Set VITE_CAFE_API_BASE_URL to enable API mode."
        );
    }

    const headers = { Accept: "application/json" };
    const token = tokenProvider?.();
    if (token) headers.Authorization = `Bearer ${token}`;

    const init = { method, headers, signal };
    if (data !== undefined) {
        headers["Content-Type"] = "application/json";
        init.body = JSON.stringify(data);
    }

    let response;
    try {
        response = await fetch(buildUrl(path, params), init);
    } catch (error) {
        if (error?.name === "AbortError") throw error;
        throw new NetworkError("Could not reach the cafe API. Check your connection and try again.");
    }

    const body = await parseBody(response);
    if (!response.ok) {
        throw new ApiError(
            response.status,
            body,
            typeof body === "string" && body ? body : undefined
        );
    }
    return body;
}
