# Konstrundan – ÖSKG:s digitala karta

Karta över konstnärerna i Östra Skånes Konstnärsgrupps Konstrunda. Den här grenen (`oskg-2027`) är
2027 års version: bara ÖSKG:s konstnärer, ÖSKG:s profil, 26 mars–4 april 2027.

Den äldre versionen med hela Skåne ligger kvar på grenen `dev` och på konstrundan-2026.vercel.app.

## Köra lokalt

```
npm install
cp .env.example .env.local   # fyll i värdena
npm run dev
```

## Miljövariabler (Vercel → Settings → Environment Variables)

| Variabel | Vad den gör |
|---|---|
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Google Maps-nyckeln. Utan den visas listan och konstnärssidorna men ingen karta. |
| `SITE_ACCESS_CODE` | Koden för förhandsvisning. |
| `SITE_PUBLIC` | `true` öppnar sajten för alla och släpper in sökmotorer. Sätts på släppdagen. |
| `SITE_URL` | Sajtens adress när den fått egen domän, t.ex. `https://karta.oskg.se`. |

Så länge `SITE_PUBLIC` inte är `true` är allt stängt bakom koden, även bilderna. Saknas både
`SITE_PUBLIC` och `SITE_ACCESS_CODE` släpps ingen in. Spärren håller allmänheten och sökmotorer ute;
den är inget skydd för hemligheter.

## Uppdatera konstnärerna

All data kommer från ÖSKG:s Excel-lista och bildmapp:

```
pip install openpyxl pillow pillow-heif
python scripts/import_oskg_2027.py <konstnarlista.xlsx> <bildmapp>
```

Skriptet skriver `src/data/artists.ts` och `public/images/artists/`. Ändra inte de filerna för hand.

- **Rättelser** (felstavningar, ort som saknas, Instagram-konton) läggs i `data/oskg-2027/overrides.json`.
- **Beskärning av bilder** läggs också i `overrides.json`. `crop` är en fast ruta per nummer
  (`[vänster, topp, höger, botten]` som andelar av bilden) och används för bilder som är avfotograferade
  med kanter, bakgrund eller annat som inte hör till verket. `trim` tar bort vit kant runt verket.
  Originalen i bildmappen rörs aldrig.
- **Koordinater** för nya eller flyttade adresser läggs i samma fil under `coords`. Finns ingen där
  används 2026 års koordinat från `data/oskg-2027/base-2026.json`.
- **Bilder** paras ihop med konstnären via filnamnet. Stämmer inte namnet anges filen under `image`.
- Skriptet varnar för konstnärer utan bild, bilder utan konstnär och Instagram-fält som inte är kontonamn.

## Det som byts varje år

`src/lib/site.ts`: årtal, datum, vilken Konstrunda i ordningen, sponsor.

Där finns också två val:

- `showTechnique` – teknik finns i datan men är avstängd tills den är komplett och godkänd av ÖSKG.
  `true` slår på teknikraden och teknikfiltret.
- `pinStyle` – `"plate"` (boll med nummerskylt) eller `"ring"` (boll med numret i mitten).

## Utseende

- Färgerna ligger som variabler överst i `src/app/globals.css`: vit vägg, svart text och ÖSKG:s gula.
  Rött används bara för hjärtat (favoriter) och felmeddelanden.
- Typsnittet är Familjen Grotesk och sätts i `src/app/layout.tsx`.
- Varje bild sparas i tre storlekar: `<nr>-t.webp` (listan), `<nr>.webp` (konstnärspanelen) och
  `<nr>-l.webp` (helskärm). Alla verk visas i samma ram, hela och utan beskärning. Ramens höjd
  ställs i `src/components/ArtistPicture.tsx`.

## Körsträckor

Körtid och körsträcka i "Min runda" och "I närheten" kommer från Google Maps, men hämtas inte när
besökarna använder kartan. Alla sträckor mellan adresserna är hämtade en gång och ligger i
`data/oskg-2027/drive.json`. Därför kostar det ingenting per besökare, och det fungerar utan uppkoppling.

- När adresser läggs till eller flyttas behöver tabellen hämtas om. `scripts/import_oskg_2027.py` varnar
  för de nummer som saknas. Tills dess visar appen en uppskattning för just dem, med "ca" framför.
- Hämta om: följ anvisningen överst i `scripts/drive_matrix.js` (körs i webbläsarens konsol på kartan),
  lägg filen som `data/oskg-2027/drive.json` och kör `python scripts/import_drive.py`.
- Kostnad hos Google: ett anrop per par av adresser, 76 adresser ger 5 776. De första 10 000 per månad
  är utan kostnad, därefter 5 USD per 1 000. En hämtning ryms alltså i det som är gratis, två samma
  månad gör det inte.
- "Närmast mig" i listan räknar fågelvägen, eftersom besökarens position inte finns i tabellen.

## Språk

Alla texter i gränssnittet finns på svenska och engelska i `src/lib/i18n.ts`. Svenska är förvalt, och
knappen "EN" i sidhuvudet byter. Valet sparas i besökarens webbläsare. Konstnärernas egna uppgifter
översätts inte. En ny text läggs in på båda språken i den filen; TypeScript säger till om en saknas.

## Besökarens egna val

Favoriter ("Min runda"), besökta ateljéer, mörkt läge och språk sparas i besökarens webbläsare och
ingen annanstans. Det finns inga konton och ingenting skickas till någon server.

## Stöd för dålig täckning

`public/sw.js` sparar sidan, skripten och konstnärernas småbilder i telefonen en stund efter första
besöket. Sedan går listan och konstnärernas uppgifter att läsa utan uppkoppling. Google-kartan kräver
alltid nät: saknas det visas ett meddelande med en knapp till listan.

- Sidor hämtas alltid från nätet först, så ändringar syns direkt. Den sparade sidan används bara när
  nätet saknas eller inte svarar inom några sekunder.
- Töm det som sparats hos besökarna: byt `VERSION` överst i `public/sw.js`.
- Stänga av helt: ersätt innehållet i `public/sw.js` med raderna nedan och ta bort `<OfflineSupport />`
  i `src/app/page.tsx`. Filen måste ligga kvar ett tag så att besökarnas webbläsare hinner hämta den.

  ```js
  self.addEventListener("install", () => self.skipWaiting());
  self.addEventListener("activate", async () => {
    for (const name of await caches.keys()) await caches.delete(name);
    await self.registration.unregister();
  });
  ```

## Delningsbild

`public/brand/og.png` är bilden som visas när länken till kartan klistras in i Facebook, sms eller
mejl. Den görs om med `python scripts/make_og.py` efter ett bygge och hämtar titel, datum och antal
från koden. Konstnärssidorna visar i stället konstnärens egen bild.

## Länkar

- `/?runda=2,17,101` är en delad runda. Den som öppnar länken får frågan om konstnärerna ska läggas
  till bland de egna favoriterna.
- `/?nr=101` öppnar kartan med konstnär nr 101 vald. Adressen följer med när man klickar runt,
  så bakåtknappen stänger panelen.
- `/artist/101` är konstnärens egen sida. Det är den som delas från panelen, eftersom den har
  namn och bild i förhandsvisningen när länken klistras in i t.ex. Facebook eller sms.

## Släppa kartan

1. Sätt `SITE_PUBLIC=true` och `SITE_URL` i Vercel och bygg om.
2. Lägg till domänen (karta.oskg.se) på projektet i Vercel och DNS-raden hos ÖSKG:s domänleverantör.
3. Lägg till domänen bland tillåtna adresser för Maps-nyckeln i Google Cloud.
4. Sätt dygnsgränsen för kartvisningar i Google Cloud enligt det kostnadstak som avtalats med ÖSKG.

## Statistik

Vercel Analytics räknar besök och enheter. Varje gång en konstnär öppnas på kartan skickas händelsen
`konstnar_visad` med nummer och namn, som underlag till sammanställningen efter Konstrundan.
