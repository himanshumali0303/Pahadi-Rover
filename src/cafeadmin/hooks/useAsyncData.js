import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Runs an async `fetcher` and tracks loading/error/data. Re-runs whenever the
 * (JSON-serializable) `deps` change or `reload()` is called. Loading is derived
 * from a request "stamp" rather than set before the fetch, which keeps this
 * effect free of synchronous state writes.
 */
export function useAsyncData(fetcher, deps = []) {
    const key = JSON.stringify(deps);
    const [nonce, setNonce] = useState(0);
    const [result, setResult] = useState({ stamp: null, data: null, error: null });
    const fetcherRef = useRef(fetcher);

    useEffect(() => {
        fetcherRef.current = fetcher;
    });

    const stamp = `${key}#${nonce}`;

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const data = await fetcherRef.current();
                if (!cancelled) setResult({ stamp, data, error: null });
            } catch (error) {
                if (!cancelled) setResult({ stamp, data: null, error });
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [stamp]);

    const loading = result.stamp !== stamp;

    const reload = useCallback(() => setNonce((n) => n + 1), []);

    return {
        data: loading ? null : result.data,
        loading,
        error: loading ? null : result.error,
        reload,
    };
}
