"use client";

import { createIdStore } from "./idStore";

const useIds = createIdStore("konstrundan-oskg-besokta");

/** Ateljéer som besökaren har bockat av. Sparas i webbläsaren. */
export function useVisited() {
  const { ids, count, toggle, has } = useIds();
  return { visitedIds: ids, visitedCount: count, toggleVisited: toggle, isVisited: has };
}
