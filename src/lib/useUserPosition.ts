"use client";

import { useCallback, useSyncExternalStore } from "react";

export interface UserPosition {
  /** idle: inte frågat. asking: väntar på svar. ok: position finns. denied: nekad eller otillgänglig. */
  status: "idle" | "asking" | "ok" | "denied";
  lat?: number;
  lng?: number;
}

const IDLE: UserPosition = { status: "idle" };
let state: UserPosition = IDLE;
const listeners = new Set<() => void>();

function set(next: UserPosition) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Besökarens position, hämtad först när den behövs (t.ex. "Närmast mig"). */
export function useUserPosition() {
  const position = useSyncExternalStore(
    subscribe,
    () => state,
    () => IDLE
  );

  const request = useCallback(() => {
    if (state.status === "asking") return;
    if (!navigator.geolocation) {
      set({ status: "denied" });
      return;
    }
    if (state.status !== "ok") set({ status: "asking" });
    navigator.geolocation.getCurrentPosition(
      (pos) => set({ status: "ok", lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => set({ status: "denied" }),
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 12_000 }
    );
  }, []);

  return { position, request };
}
