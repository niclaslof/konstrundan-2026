"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const EMPTY: readonly number[] = [];

/**
 * En lista med konstnärsnummer som sparas i besökarens webbläsare
 * (favoriter, besökta). Inget skickas till någon server.
 */
export function createIdStore(key: string) {
  let cache: readonly number[] | null = null;
  const listeners = new Set<() => void>();

  function read(): readonly number[] {
    if (cache) return cache;
    try {
      const raw = JSON.parse(localStorage.getItem(key) ?? "[]");
      cache = Array.isArray(raw) ? raw.filter((n) => typeof n === "number") : EMPTY;
    } catch {
      cache = EMPTY;
    }
    return cache;
  }

  function write(next: readonly number[]) {
    cache = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Privat läge eller fullt lagringsutrymme: listan gäller då bara tills sidan stängs.
    }
    listeners.forEach((l) => l());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = null;
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  return function useIds() {
    const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
    const set = useMemo(() => new Set(ids), [ids]);

    const toggle = useCallback((id: number) => {
      const current = read();
      write(current.includes(id) ? current.filter((n) => n !== id) : [...current, id]);
    }, []);

    const addMany = useCallback((more: readonly number[]) => {
      const current = read();
      const added = more.filter((id) => !current.includes(id));
      if (added.length) write([...current, ...added]);
    }, []);

    const has = useCallback((id: number) => set.has(id), [set]);

    return { ids, count: ids.length, toggle, addMany, has };
  };
}
