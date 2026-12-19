/**
 * Allt som byts från år till år ligger här.
 */
export const SITE = {
  year: 2027,
  /** Vilken Konstrunda i ordningen. */
  edition: 59,
  dates: "26 mars–4 april",
  title: "Konstrundan 2027",
  tagline: "Öppna ateljéer i östra Skåne",
  org: "Östra Skånes Konstnärsgrupp",
  orgShort: "ÖSKG",
  orgUrl: "https://oskg.se",
  infoUrl: "https://oskg.se/konstrundan/",
  /** Sätt till null om ingen sponsor ska visas. */
  sponsor: { label: "Huvudsponsor", name: "Sparbanken Syd", url: "https://www.sparbankensyd.se/" } as
    | { label: string; name: string; url: string }
    | null,
  /**
   * Teknik finns i datan men visas inte förrän den är komplett och godkänd.
   * true slår på teknikraden och teknikfiltret.
   */
  showTechnique: false,
  /** "plate": boll med nummerskylt. "ring": boll med numret i mitten. */
  pinStyle: "plate" as "plate" | "ring",
} as const;

/** Sajten är stängd bakom kod tills SITE_PUBLIC=true sätts i Vercel. */
export const IS_PUBLIC = process.env.SITE_PUBLIC === "true";

export const BRAND = {
  yellow: "#FEED00",
  red: "#E30713",
  ink: "#141414",
} as const;

/** m: konstnärspanelen (960 px), t: listan (320 px), l: helskärm (1800 px). */
export function artistImage(id: number, size: "m" | "t" | "l" = "m") {
  return `/images/artists/${id}${size === "m" ? "" : `-${size}`}.webp`;
}

export function directionsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function displayUrl(website: string) {
  return website.replace(/^www\./, "");
}
