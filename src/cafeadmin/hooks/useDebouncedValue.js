import { useEffect, useState } from "react";

/** Delays rapid value changes (e.g. search typing) to avoid a fetch per keystroke. */
export function useDebouncedValue(value, delay = 250) {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);

    return debounced;
}
