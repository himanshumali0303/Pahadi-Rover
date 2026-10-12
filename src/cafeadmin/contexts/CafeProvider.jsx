import { useCallback, useMemo, useState } from "react";
import { getRepositories } from "../data/repositories.js";
import { useAsyncData } from "../hooks/useAsyncData.js";
import { CafeContext } from "./cafe-context.js";

const STORAGE_KEY = "cafeadmin:selectedCafeId";

function readStoredSelection() {
    try {
        return window.localStorage.getItem(STORAGE_KEY) || "";
    } catch {
        return "";
    }
}

function persistSelection(id) {
    try {
        if (id) window.localStorage.setItem(STORAGE_KEY, id);
        else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Storage unavailable (private mode) — in-memory selection still works.
    }
}

/**
 * Loads the cafe list once and tracks the active cafe. The selection is stored
 * in localStorage, and derived against the loaded list so a deleted cafe
 * automatically falls back to the first available one.
 */
export function CafeProvider({ children }) {
    const repositories = useMemo(() => getRepositories(), []);
    const [storedId, setStoredId] = useState(readStoredSelection);

    const { data, loading, error, reload } = useAsyncData(() => repositories.cafes.list(), []);

    const cafes = useMemo(() => data ?? [], [data]);
    const selectedCafeId = cafes.some((cafe) => cafe.id === storedId) ? storedId : cafes[0]?.id ?? "";

    const setSelectedCafeId = useCallback((id) => {
        setStoredId(id || "");
        persistSelection(id || "");
    }, []);

    const selectedCafe = useMemo(
        () => cafes.find((cafe) => cafe.id === selectedCafeId) || null,
        [cafes, selectedCafeId]
    );

    const value = useMemo(
        () => ({
            repositories,
            cafes,
            loading,
            error,
            reload,
            selectedCafeId,
            selectedCafe,
            setSelectedCafeId,
        }),
        [repositories, cafes, loading, error, reload, selectedCafeId, selectedCafe, setSelectedCafeId]
    );

    return <CafeContext.Provider value={value}>{children}</CafeContext.Provider>;
}
