/** Avståndet fågelvägen mellan två punkter, i kilometer. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** "350 m" under en kilometer, annars "1,2 km" med svenskt decimalkomma. */
export function formatDistance(km: number) {
  if (km < 0.05) return "Samma plats";
  if (km < 1) return `${Math.round(km * 20) * 50} m`;
  return `${km.toFixed(km < 10 ? 1 : 0).replace(".", ",")} km`;
}
