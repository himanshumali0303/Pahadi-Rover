// The single provider switch for the whole panel. Pages/features import
// `getRepositories()` (or `useRepositories()`) and never branch on mock vs API.

import { isApiMode } from "../config/env.js";
import { createMockRepositories } from "./mock/mockRepositories.js";
import { createApiRepositories } from "./api/apiRepositories.js";

let instance = null;

export function getRepositories() {
    if (!instance) {
        instance = isApiMode() ? createApiRepositories() : createMockRepositories();
    }
    return instance;
}

/** Drops the cached instance (tests, or after switching provider at runtime). */
export function resetRepositories() {
    instance = null;
}

export function isMockMode() {
    return !isApiMode();
}
