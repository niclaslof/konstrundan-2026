/** Avståndet fågelvägen mellan två punkter, i kilometer. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * "350 m" under en kilometer, annars "1,2 km". Decimaltecknet följer språket.
 * `samePlace` visas när punkterna ligger på samma adress.
 */
export function formatDistance(km: number, lang: "sv" | "en" = "sv", samePlace?: string) {
  if (samePlace && km < 0.05) return samePlace;
  if (km < 1) return `${Math.max(50, Math.round(km * 20) * 50)} m`;
  const value = km.toFixed(km < 10 ? 1 : 0);
  return `${lang === "sv" ? value.replace(".", ",") : value} km`;
}

/**
 * Ordnar stoppen så att nästa alltid är det närmaste som är kvar.
 * Börjar vid `start` om den finns, annars vid det första stoppet.
 */
export function shortestOrder<T extends { lat: number; lng: number }>(stops: T[], start?: { lat: number; lng: number }) {
  if (stops.length <= 1) return stops;
  const remaining = [...stops];
  const route: T[] = [];
  let from: { lat: number; lng: number } = start ?? remaining[0];
  while (remaining.length > 0) {
    let nearest = 0;
    let best = Infinity;
    remaining.forEach((stop, i) => {
      const d = distanceKm(from, stop);
      if (d < best) {
        best = d;
        nearest = i;
      }
    });
    const next = remaining.splice(nearest, 1)[0];
    route.push(next);
    from = next;
  }
  return route;
}
