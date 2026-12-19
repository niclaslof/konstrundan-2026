import { artists } from "@/data/artists";

/**
 * Alla platser med koordinater. Används av scripts/drive_matrix.js, som hämtar
 * körsträckor mellan dem från Google. Samma uppgifter finns redan öppet på kartan.
 */
export function GET() {
  return Response.json(artists.map((a) => ({ id: a.id, lat: a.lat, lng: a.lng })));
}
