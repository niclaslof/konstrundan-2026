"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "konstrundan-oskg-favoriter";
const EMPTY: readonly number[] = [];

let cache: readonly number[] | null = null;
const listeners = new Set<() => void>();

function read(): readonly number[] {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(raw) ? raw.filter((n) => typeof n === "number") : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: readonly number[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Privat läge eller fullt lagringsutrymme: favoriterna gäller då bara tills sidan stängs.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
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

/** Favoriter sparas i besökarens webbläsare, per konstnärsnummer. */
export function useFavorites() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  const set = useMemo(() => new Set(ids), [ids]);

  const toggleFavorite = useCallback((id: number) => {
    const current = read();
    write(current.includes(id) ? current.filter((n) => n !== id) : [...current, id]);
  }, []);

  const isFavorite = useCallback((id: number) => set.has(id), [set]);

  return { favoriteIds: ids, favoriteCount: ids.length, toggleFavorite, isFavorite };
}
