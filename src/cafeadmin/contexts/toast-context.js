import { createContext, useContext } from "react";

/**
 * App-wide toast notifications so pages can confirm writes (and surface
 * failures) without each owning its own banner state.
 */
export const ToastContext = createContext(null);

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) throw new Error("useToast must be used inside <ToastProvider>.");
    return context;
}
