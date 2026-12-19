/*
 * Konstrundan: stöd för dålig täckning.
 *
 * Sparar sidan, dess skript och konstnärernas småbilder i telefonen, så att listan och
 * uppgifterna går att läsa utan uppkoppling. Google-kartan kräver alltid nät.
 *
 * Byt VERSION för att tömma allt som sparats hos besökarna.
 * Stänga av helt: se README, "Stöd för dålig täckning".
 */
const VERSION = "v1";
const PAGES = `kr-pages-${VERSION}`;
const ASSETS = `kr-assets-${VERSION}`;
const IMAGES = `kr-images-${VERSION}`;
/** Så länge väntar vi på nätet innan den sparade sidan visas i stället. */
const PAGE_TIMEOUT_MS = 3500;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [PAGES, ASSETS, IMAGES];
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith("kr-") && !keep.includes(n)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })()
  );
});

/** Bara riktiga svar sparas: inte fel, och inte omdirigeringen till kodsidan. */
function storable(response) {
  return response.ok && response.type === "basic" && !response.redirected;
}

/** Startsidan är en och samma sida oavsett ?nr= och ?runda=. */
function pageKey(url) {
  return url.pathname === "/" ? "/" : url.pathname;
}

async function fetchAndStore(cacheName, key, request) {
  const response = await fetch(request);
  if (storable(response)) {
    const cache = await caches.open(cacheName);
    await cache.put(key, response.clone());
  }
  return response;
}

/** Skript och typsnitt har unika namn per version: finns filen sparad är den rätt. */
async function cacheFirst(request) {
  const cached = await caches.match(request.url);
  return cached || fetchAndStore(ASSETS, request.url, request);
}

/** Bilder: visa den sparade direkt och hämta en ny i bakgrunden. */
async function staleWhileRevalidate(request) {
  const cached = await caches.match(request.url);
  const fresh = fetchAndStore(IMAGES, request.url, request);
  if (!cached) return fresh;
  fresh.catch(() => {});
  return cached;
}

/** Sidor: nätet först, så att ändringar syns direkt. Sparad sida om nätet saknas eller är för långsamt. */
async function networkFirst(request, key) {
  const cached = await caches.match(key);
  const fresh = fetchAndStore(PAGES, key, request);
  if (!cached) return fresh;
  const slow = new Promise((resolve) => setTimeout(() => resolve(cached), PAGE_TIMEOUT_MS));
  return Promise.race([fresh.catch(() => cached), slow]);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Google Maps, statistik och allt annat utifrån går som vanligt.
  if (url.origin !== self.location.origin) return;
  const path = url.pathname;
  if (path.startsWith("/api/") || path.startsWith("/_vercel") || path === "/kod" || path === "/sw.js") return;

  if (path.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
  } else if (path.startsWith("/images/") || path.startsWith("/brand/") || /\.(png|webp|ico)$/.test(path)) {
    event.respondWith(staleWhileRevalidate(request));
  } else if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, pageKey(url)));
  }
});

/**
 * Sidan ber om att få det viktigaste sparat i förväg, en stund efter att den laddats.
 * Det som redan finns hämtas inte igen.
 */
async function warm({ pages = [], assets = [], images = [] }) {
  const jobs = [
    ...pages.map((url) => [PAGES, url]),
    ...assets.map((url) => [ASSETS, url]),
    ...images.map((url) => [IMAGES, url]),
  ];
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const [cacheName, url] = jobs[next++];
      const absolute = new URL(url, self.location.origin);
      if (absolute.origin !== self.location.origin) continue;
      const key = cacheName === PAGES ? pageKey(absolute) : absolute.href;
      try {
        if (cacheName !== PAGES && (await caches.match(key))) continue;
        await fetchAndStore(cacheName, key, new Request(absolute.href, { credentials: "same-origin" }));
      } catch {
        // Nätet försvann: resten får vänta till nästa besök.
        return;
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
}

self.addEventListener("message", (event) => {
  if (event.data?.type !== "warm") return;
  event.waitUntil(
    warm(event.data).then(() => {
      event.source?.postMessage({ type: "warm-done" });
    })
  );
});
