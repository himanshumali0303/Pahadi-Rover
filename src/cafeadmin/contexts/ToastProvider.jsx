import { useCallback, useMemo, useRef, useState } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";
import { ToastContext } from "./toast-context.js";

const TONES = {
    success: {
        icon: CheckCircle2,
        className: "border-pahadi/25 bg-snow text-text",
        iconClass: "text-pahadi",
    },
    error: {
        icon: XCircle,
        className: "border-rose-200 bg-snow text-text",
        iconClass: "text-rose-600",
    },
};

function ToastViewport({ toasts, onDismiss }) {
    if (toasts.length === 0) return null;
    return (
        <div
            className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] flex flex-col items-center gap-2 p-4 sm:items-end"
            role="region"
            aria-label="Notifications"
        >
            {toasts.map((toast) => {
                const tone = TONES[toast.tone] ?? TONES.success;
                const Icon = tone.icon;
                return (
                    <div
                        key={toast.id}
                        role="status"
                        className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg ${tone.className}`}
                    >
                        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${tone.iconClass}`} aria-hidden="true" />
                        <p className="flex-1 text-sm font-medium">{toast.message}</p>
                        <button
                            type="button"
                            onClick={() => onDismiss(toast.id)}
                            aria-label="Dismiss notification"
                            className="rounded-lg p-0.5 text-muted transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pahadi"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}

/** Provides `notify(message, tone)` and renders the toast viewport. */
export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const counter = useRef(0);
    const timers = useRef(new Map());

    const dismiss = useCallback((id) => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
        const timer = timers.current.get(id);
        if (timer) {
            clearTimeout(timer);
            timers.current.delete(id);
        }
    }, []);

    const notify = useCallback(
        (message, tone = "success") => {
            if (!message) return;
            counter.current += 1;
            const id = `toast_${counter.current}`;
            setToasts((current) => [...current, { id, message, tone }]);
            const timer = setTimeout(() => {
                dismiss(id);
                timers.current.delete(id);
            }, 4000);
            timers.current.set(id, timer);
        },
        [dismiss]
    );

    const value = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);

    return (
        <ToastContext.Provider value={value}>
            {children}
            <ToastViewport toasts={toasts} onDismiss={dismiss} />
        </ToastContext.Provider>
    );
}
