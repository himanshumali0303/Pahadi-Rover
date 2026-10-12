import { createContext, useContext } from "react";

/**
 * Shared cafe context: the list of cafes plus the currently-selected cafe, so
 * every Categories/Menu Items screen is automatically scoped to one cafe.
 */
export const CafeContext = createContext(null);

export function useCafes() {
    const context = useContext(CafeContext);
    if (!context) throw new Error("useCafes must be used inside <CafeProvider>.");
    return context;
}
