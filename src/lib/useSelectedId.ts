"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Vald konstnär ligger i adressen (/?nr=101). Då fungerar webbläsarens bakåtknapp
 * för att stänga panelen, och adressen går att kopiera rakt av.
 */
const EVENT = "konstrundan:nr";
/** Märker den historikpost som vi själva lade till när panelen öppnades. */
const FLAG = "krPanel";

function read(): number | null {
  const value = new URLSearchParams(window.location.search).get("nr");
  return value && /^\d+$/.test(value) ? Number(value) : null;
}

function subscribe(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener(EVENT, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(EVENT, listener);
  };
}

const notify = () => window.dispatchEvent(new Event(EVENT));

export function useSelectedId() {
  const selectedId = useSyncExternalStore(subscribe, read, () => null);

  const select = useCallback((id: number) => {
    const url = `/?nr=${id}`;
    if (read() === null) {
      // Panelen öppnas: ny post i historiken, så att bakåt stänger den.
      window.history.pushState({ [FLAG]: true }, "", url);
    } else {
      // Byte från en konstnär till en annan: samma post.
      window.history.replaceState({ [FLAG]: Boolean(window.history.state?.[FLAG]) }, "", url);
    }
    notify();
  }, []);

  const clear = useCallback(() => {
    if (read() === null) return;
    if (window.history.state?.[FLAG]) {
      // Vi lade till posten: gå tillbaka i stället för att lämna den kvar.
      window.history.back();
    } else {
      // Sidan öppnades direkt på en konstnär: det finns inget att gå tillbaka till.
      window.history.replaceState(null, "", "/");
      notify();
    }
  }, []);

  return { selectedId, select, clear };
}
