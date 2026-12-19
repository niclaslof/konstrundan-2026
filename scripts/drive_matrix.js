/*
 * Hämtar körsträcka och körtid mellan alla adresser på kartan från Google Maps (Routes API).
 *
 * Körs EN gång när adresserna har ändrats, inte av besökarna. Resultatet sparas i
 * data/oskg-2027/drive.json och byggs in i appen, så att rundan kan räknas ut utan
 * att varje besökare kostar ett anrop till Google.
 *
 * Så här:
 *   1. Öppna kartan i webbläsaren (inloggad med koden om den är stängd) och vänta tills kartan syns.
 *   2. Öppna webbläsarens konsol (F12), klistra in hela den här filen och tryck Enter.
 *   3. Vänta ett par minuter. Filen drive.json laddas ned när allt är klart.
 *   4. Lägg filen som data/oskg-2027/drive.json och kör scripts/import_oskg_2027.py som vanligt.
 *
 * Kostnad: ett anrop räknas per par av adresser (76 adresser = 5 776). Google ger 10 000 sådana
 * per månad utan kostnad (Routes: Compute Route Matrix Essentials), därefter 5 USD per 1 000.
 * Kör alltså inte skriptet mer än en gång per månad utan att räkna efter.
 * Google tillåter 3 000 par per minut, därför pausen mellan anropen.
 */
(async () => {
  const page = await fetch("/api/platser").then((r) => r.json());
  const key = (p) => `${p.lat.toFixed(6)},${p.lng.toFixed(6)}`;
  const coords = [...new Map(page.map((p) => [key(p), { lat: p.lat, lng: p.lng }])).values()];
  const n = coords.length;
  if (!confirm(`${n} adresser ger ${n * n} par. Fortsätta?`)) return;

  const { RouteMatrix } = await google.maps.importLibrary("routes");
  const dist = coords.map(() => []);
  const dur = coords.map(() => []);
  const chunks = [];
  for (let i = 0; i < n; i += 25) chunks.push([i, Math.min(i + 25, n)]);

  let done = 0;
  for (const [a0, a1] of chunks) {
    for (const [b0, b1] of chunks) {
      const { matrix } = await RouteMatrix.computeRouteMatrix({
        origins: coords.slice(a0, a1),
        destinations: coords.slice(b0, b1),
        travelMode: "DRIVING",
        // Utan trafikdata: billigaste prisnivån, och samma svar oavsett när skriptet körs.
        routingPreference: "TRAFFIC_UNAWARE",
        fields: ["distanceMeters", "durationMillis", "condition"],
      });
      matrix.rows.forEach((row, i) =>
        row.items.forEach((item, j) => {
          const ok = item.condition === "ROUTE_EXISTS";
          dist[a0 + i][b0 + j] = ok ? (item.distanceMeters ?? 0) : null;
          dur[a0 + i][b0 + j] = ok ? Math.round((item.durationMillis ?? 0) / 1000) : null;
        })
      );
      console.log(`${++done} av ${chunks.length ** 2} anrop klara`);
      await new Promise((r) => setTimeout(r, 16000));
    }
  }

  const blob = new Blob([JSON.stringify({ coords, dist, dur })], { type: "application/json" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "drive.json" });
  a.click();
  console.log("Klart: drive.json är nedladdad.");
})();
