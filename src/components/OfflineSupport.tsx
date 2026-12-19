"use client";

import { useEffect } from "react";
import { artists } from "@/data/artists";
import { artistImage } from "@/lib/site";

/**
 * Slår på stödet för dålig täckning (public/sw.js) och ber det spara sidan, skripten och
 * konstnärernas småbilder. Det sker en stund efter att sidan laddats, så att det aldrig
 * tävlar med kartan om uppkopplingen.
 */
export default function OfflineSupport() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    let cancelled = false;

    const onMessage = (event: MessageEvent) => {
      // Märker sidan när allt är sparat. Används av testerna.
      if (event.data?.type === "warm-done") document.documentElement.dataset.offlineReady = "true";
    };
    navigator.serviceWorker.addEventListener("message", onMessage);

    const start = async () => {
      try {
        await navigator.serviceWorker.register("/sw.js");
        const registration = await navigator.serviceWorker.ready;
        if (cancelled || !registration.active) return;

        const assets = performance
          .getEntriesByType("resource")
          .map((entry) => entry.name)
          .filter((url) => url.startsWith(`${window.location.origin}/_next/static/`));
        // Med "spara data" påslaget i telefonen hämtas inga bilder i förväg.
        const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
        const images = saveData
          ? []
          : [
              "/brand/oskg-logo.png",
              "/brand/oskg-logo-dark.png",
              ...artists.filter((a) => a.image).map((a) => artistImage(a.id, "t")),
            ];
        registration.active.postMessage({ type: "warm", pages: ["/"], assets, images });
      } catch {
        // Webbläsaren tillåter inte detta (t.ex. privat läge): sidan fungerar som vanligt med nät.
      }
    };

    const timer = window.setTimeout(start, 3000);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      navigator.serviceWorker.removeEventListener("message", onMessage);
    };
  }, []);

  return null;
}
