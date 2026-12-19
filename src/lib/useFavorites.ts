"use client";

import { createIdStore } from "./idStore";

const useIds = createIdStore("konstrundan-oskg-favoriter");

/** Favoriter ("Min runda") sparas i besökarens webbläsare, per konstnärsnummer. */
export function useFavorites() {
  const { ids, count, toggle, addMany, has } = useIds();
  return { favoriteIds: ids, favoriteCount: count, toggleFavorite: toggle, addFavorites: addMany, isFavorite: has };
}
