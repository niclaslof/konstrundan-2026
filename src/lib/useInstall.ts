"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Händelsen som Chrome och Edge skickar när sidan går att lägga till på hemskärmen. */
interface InstallEvent extends Event {
  prompt: () => Promise<void>;
}

let saved: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // Visa inte webbläsarens egen ruta direkt: besökaren väljer själv under "Om Konstrundan".
    event.preventDefault();
    saved = event as InstallEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    saved = null;
    notify();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export type InstallHelp = "button" | "ios" | "menu" | "none";

/**
 * Hur besökaren kan lägga kartan på hemskärmen:
 * "button": webbläsaren kan göra det direkt. "ios": Safari på iPhone/iPad, görs via Dela-menyn.
 * "menu": annan mobilwebbläsare, görs via webbläsarens meny. "none": redan gjort, eller dator.
 */
export function useInstall() {
  const canPrompt = useSyncExternalStore(
    subscribe,
    () => saved !== null,
    () => false
  );

  const install = useCallback(() => {
    saved?.prompt().catch(() => {});
    saved = null;
    notify();
  }, []);

  let help: InstallHelp = "none";
  if (typeof window !== "undefined") {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const ios =
      /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const phone = window.matchMedia("(pointer: coarse)").matches;
    if (standalone) help = "none";
    else if (canPrompt) help = "button";
    else if (ios) help = "ios";
    else if (phone) help = "menu";
  }

  return { help, install };
}
