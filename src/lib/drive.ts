import { DRIVE_HM, DRIVE_INDEX, DRIVE_MIN, DRIVE_SIZE } from "@/data/drive";
import { distanceKm } from "./geo";

interface Place {
  id: number;
  lat: number;
  lng: number;
}

export interface Leg {
  km: number;
  min: number;
  /** true: från Google Maps. false: uppskattat, eftersom adressen saknas i tabellen. */
  exact: boolean;
}

/**
 * Körsträcka och körtid med bil mellan två konstnärer. Uppgifterna är hämtade från
 * Google Maps i förväg (scripts/drive_matrix.js), så inget anrop görs när besökaren använder kartan.
 */
export function driveBetween(a: Place, b: Place): Leg {
  const i = DRIVE_INDEX[a.id];
  const j = DRIVE_INDEX[b.id];
  if (i !== undefined && j !== undefined) {
    const at = i * DRIVE_SIZE + j;
    if (DRIVE_HM[at] >= 0 && DRIVE_MIN[at] >= 0) return { km: DRIVE_HM[at] / 10, min: DRIVE_MIN[at], exact: true };
  }
  // Ny eller flyttad adress: räkna med att vägen är en dryg tredjedel längre än fågelvägen, i 50 km/h.
  const km = distanceKm(a, b) * 1.35;
  return { km, min: Math.round((km / 50) * 60), exact: false };
}

/** "8 min" eller "1 h 12 min". */
export function formatMinutes(min: number) {
  if (min < 60) return `${Math.max(1, min)} min`;
  const rest = min % 60;
  return rest ? `${Math.floor(min / 60)} h ${rest} min` : `${Math.floor(min / 60)} h`;
}

/**
 * Ordnar stoppen så att den sammanlagda körtiden blir så kort som möjligt.
 * Först närmaste granne, sedan vänds delsträckor tills inget byte lönar sig.
 * `fixedFirst`: det första stoppet står kvar (det som ligger närmast besökaren).
 * Annars prövas varje stopp som start, så länge rundan är kort nog för att det ska gå fort.
 */
export function quickestOrder<T extends Place>(stops: T[], fixedFirst = false): T[] {
  if (stops.length < 3) return stops;
  const time = (a: T, b: T) => driveBetween(a, b).min;
  const total = (r: T[]) => r.reduce((sum, stop, i) => (i ? sum + time(r[i - 1], stop) : 0), 0);

  const from = (start: number) => {
    const remaining = [...stops];
    const route = remaining.splice(start, 1);
    while (remaining.length) {
      const last = route[route.length - 1];
      let best = 0;
      remaining.forEach((stop, i) => {
        if (time(last, stop) < time(last, remaining[best])) best = i;
      });
      route.push(remaining.splice(best, 1)[0]);
    }
    let improved = true;
    while (improved) {
      improved = false;
      for (let i = fixedFirst ? 1 : 0; i < route.length - 1; i++) {
        for (let j = i + 1; j < route.length; j++) {
          const candidate = [...route.slice(0, i), ...route.slice(i, j + 1).reverse(), ...route.slice(j + 1)];
          if (total(candidate) < total(route)) {
            route.splice(0, route.length, ...candidate);
            improved = true;
          }
        }
      }
    }
    return route;
  };

  if (fixedFirst || stops.length > 12) return from(0);
  return stops.map((_, start) => from(start)).reduce((best, route) => (total(route) < total(best) ? route : best));
}
