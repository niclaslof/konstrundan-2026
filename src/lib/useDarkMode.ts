"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

const KEY = "konstrundan-dark";
const listeners = new Set<() => void>();

function read(): boolean {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored !== null) return stored === "true";
  } catch {
    // Ingen lagring: följ systemets inställning.
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    mq.removeEventListener("change", listener);
  };
}

export function useDarkMode() {
  const isDark = useSyncExternalStore(subscribe, read, () => false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const toggle = useCallback(() => {
    try {
      localStorage.setItem(KEY, String(!read()));
    } catch {
      // Utan lagring går läget inte att byta för hand.
    }
    listeners.forEach((l) => l());
  }, []);

  return { isDark, toggle };
}
