/**
 * Kodspärren som håller kartan stängd tills den släpps.
 *
 * SITE_PUBLIC=true      → sajten är öppen för alla, ingen kod.
 * SITE_ACCESS_CODE=...  → koden som släpper in den som förhandsgranskar.
 * Ingen av dem satt     → sajten är stängd för alla.
 *
 * Det här håller allmänheten och sökmotorer ute. Det är inget skydd för hemligheter.
 */
export const ACCESS_COOKIE = "kr_access";

export async function accessToken(code: string): Promise<string> {
  const data = new TextEncoder().encode(`konstrundan-oskg:${code}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Bara interna sökvägar får följa med som "gå vidare till". */
export function safeNext(value: unknown): string {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/kod")
    ? value
    : "/";
}
