// Shared data-fetching hooks for the admin area (strict API-driven state) and
// the public pages (live data when a backend is configured, published static
// content otherwise — see the live hooks at the bottom).

import { useCallback, useEffect, useRef, useState } from "react";
import { isApiConfigured } from "@/api/client";
import { getCafeMenu } from "@/api/menu";
import { getPublicRoom, getPublicRooms } from "@/api/roomsFeed";
import { extractList } from "@/api/normalize";

/**
 * Generic async resource: `fetcher` is called on mount (and on reload()), and
 * results are only applied if the component is still mounted.
 */
export function useAsync(fetcher, { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const [nonce, setNonce] = useState(0);
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    Promise.resolve()
      .then(() => fetcherRef.current())
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        if (!cancelled) setState({ data: null, loading: false, error });
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, nonce]);

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setNonce((n) => n + 1);
  }, []);

  return { ...state, reload };
}

/**
 * Paginated list state for admin tables/grids. `fetcher({ page })` should
 * resolve to a list response; the raw count/next/previous are kept so the UI
 * can show prev/next controls whenever the backend paginates.
 */
export function usePagedList(fetcher) {
  const [page, setPage] = useState(1);
  const [pageInfo, setPageInfo] = useState({ count: 0, next: null, previous: null });
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const { data, loading, error, reload } = useAsync(async () => {
    const result = extractList(await fetcherRef.current({ page }));
    setPageInfo({ count: result.count, next: result.next, previous: result.previous });
    return result.results;
  });

  const goToPage = useCallback(
    (nextPage) => {
      if (nextPage < 1) return;
      setPage(nextPage);
      reload();
    },
    [reload]
  );

  return {
    items: data ?? [],
    loading,
    error,
    reload,
    page,
    goToPage,
    ...pageInfo,
  };
}

/**
 * Live list for public sections. When no backend is configured the published
 * static `fallback` is returned immediately and nothing is fetched. When a
 * backend IS configured the list is fetched and mapped; if the request fails,
 * or the backend has no records yet, the published static content stays in
 * place (a public marketing page must not go blank because the CMS is
 * offline or empty — this is the documented, deliberate deviation from the
 * admin's strict no-fallback rule).
 */
export function useLiveList(fetcher, mapper, fallback) {
  const [state, setState] = useState({
    items: fallback,
    live: false,
    loading: isApiConfigured(),
  });
  const fetcherRef = useRef(fetcher);
  const mapperRef = useRef(mapper);
  useEffect(() => {
    fetcherRef.current = fetcher;
    mapperRef.current = mapper;
  }, [fetcher, mapper]);

  useEffect(() => {
    if (!isApiConfigured()) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const { results } = extractList(await fetcherRef.current());
        if (cancelled) return;
        if (results.length === 0) {
          setState((prev) => ({ ...prev, loading: false }));
          return;
        }
        setState({ items: results.map(mapperRef.current), live: true, loading: false });
      } catch {
        if (!cancelled) setState((prev) => ({ ...prev, loading: false }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

/**
 * Public cafè menu. The menu has its own unauthenticated endpoint, so this is
 * always fetched (no VITE_API_BASE_URL / fallback gate) and it exposes REAL
 * loading / error / retry states — a failed or empty response is surfaced,
 * never masked by invented menu content.
 */
export function useCafeMenu() {
  const { data, loading, error, reload } = useAsync(getCafeMenu);
  return { categories: data ?? [], loading, error, reload };
}

/** GET /api/rooms/ -> the active rooms a customer should see. */
export async function fetchRoomList() {
  return getPublicRooms();
}

/** GET /api/rooms/<slug>/ -> one active room, or null when it is unpublished. */
export async function fetchRoomBundle(slug) {
  return getPublicRoom(slug);
}

/**
 * Room listing state for the public rooms page. The rooms endpoint is public
 * and unauthenticated, so this is always fetched (no configuration gate and no
 * static fallback) and it exposes REAL loading / error / empty states — a
 * failed request surfaces the error (with retry) rather than being masked by
 * fabricated rooms. There is no client-side filtering: every active room is
 * shown exactly as the API returns it.
 */
export function useRoomList() {
  const [state, setState] = useState({ rooms: [], loading: true, error: null });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const rooms = await fetchRoomList();
        if (!cancelled) setState({ rooms, loading: false, error: null });
      } catch (error) {
        if (!cancelled) setState({ rooms: [], loading: false, error });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [nonce]);

  const reload = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setNonce((n) => n + 1);
  }, []);

  return {
    rooms: state.rooms,
    loading: state.loading,
    error: state.error,
    live: true,
    reload,
  };
}