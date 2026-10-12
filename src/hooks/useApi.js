// Shared data-fetching hooks for the admin area (strict API-driven state) and
// the public pages (live data when a backend is configured, published static
// content otherwise — see the live hooks at the bottom).

import { useCallback, useEffect, useRef, useState } from "react";
import { isApiConfigured } from "@/api/client";
import { getCategories, getCategoryItems } from "@/api/cafe";
import { getRoom, getRooms, getRoomFacilities, getRoomImages } from "@/api/rooms";
import { buildRoomFilterParams } from "@/api/schema";
import {
  extractList,
  mapCafeCategoryRecord,
  mapFacilityRecord,
  mapRoomImageRecord,
  mapRoomRecord,
} from "@/api/normalize";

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

/** Live cafe menu: categories, with each category's items fetched in parallel. */
export function useLiveMenu(fallbackCategories) {
  const [state, setState] = useState({
    categories: fallbackCategories,
    live: false,
    loading: isApiConfigured(),
  });

  useEffect(() => {
    if (!isApiConfigured()) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const { results } = extractList(await getCategories());
        if (cancelled) return;
        if (results.length === 0) {
          setState((prev) => ({ ...prev, loading: false }));
          return;
        }
        const categories = await Promise.all(
          results.map(async (record) => {
            let items = [];
            try {
              items = extractList(await getCategoryItems(record.id)).results;
            } catch {
              items = [];
            }
            return mapCafeCategoryRecord(record, items);
          })
        );
        if (!cancelled) setState({ categories, live: true, loading: false });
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

/** Live rooms: each room's facilities + images fetched alongside the list. */
export function useLiveRooms(fallbackRooms) {
  const [state, setState] = useState({
    rooms: fallbackRooms,
    live: false,
    loading: isApiConfigured(),
  });

  useEffect(() => {
    if (!isApiConfigured()) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const rooms = await fetchRoomList();
        if (cancelled) return;
        if (rooms.length === 0) {
          setState((prev) => ({ ...prev, loading: false }));
          return;
        }
        setState({ rooms, live: true, loading: false });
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

/** Maps one raw room record and attaches its facilities and images. */
async function enrichRoom(record) {
  const room = mapRoomRecord(record);
  const [facilities, images] = await Promise.allSettled([
    getRoomFacilities(room.apiId),
    getRoomImages(room.apiId),
  ]);
  if (facilities.status === "fulfilled") {
    room.facilities = extractList(facilities.value).results
      .map(mapFacilityRecord)
      .filter(Boolean);
  }
  if (images.status === "fulfilled") {
    room.images = extractList(images.value).results
      .map(mapRoomImageRecord)
      .filter((image) => image.src);
  }
  return room;
}

/** GET /api/rooms/ (+ optional filters) -> fully-enriched room records. */
export async function fetchRoomList(params = {}) {
  const { results } = extractList(await getRooms(params));
  return Promise.all(results.map(enrichRoom));
}

/** GET /api/rooms/<id>/ + its facilities and images -> one enriched room. */
export async function fetchRoomBundle(roomId) {
  const response = await getRoom(roomId);
  return enrichRoom(response.data);
}

/**
 * Room listing state for the public rooms page. When no backend is configured
 * the published static rooms are returned as-is. When one IS configured this
 * exposes REAL loading / error / empty states — a failed request surfaces the
 * error (with retry) rather than being masked by fallback content, and no
 * fabricated rooms are ever substituted.
 */
export function useRoomList(fallbackRooms, filters = {}) {
  const configured = isApiConfigured();
  const key = JSON.stringify(buildRoomFilterParams(filters));
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState(() =>
    configured
      ? { key: null, rooms: [], error: null }
      : { key: "static", rooms: fallbackRooms, error: null }
  );

  useEffect(() => {
    if (!configured) return undefined;
    let cancelled = false;
    const params = JSON.parse(key);
    (async () => {
      try {
        const rooms = await fetchRoomList(params);
        if (!cancelled) setResult({ key, rooms, error: null });
      } catch (error) {
        if (!cancelled) setResult({ key, rooms: [], error });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [configured, key, nonce]);

  const reload = useCallback(() => {
    setResult((prev) => ({ ...prev, key: null }));
    setNonce((n) => n + 1);
  }, []);

  if (!configured) {
    return { rooms: fallbackRooms, loading: false, error: null, live: false, reload };
  }
  // Loading is derived: the current filter set has no matching result yet.
  const loading = result.key !== key;
  return {
    rooms: loading ? [] : result.rooms,
    loading,
    error: loading ? null : result.error,
    live: true,
    reload,
  };
}