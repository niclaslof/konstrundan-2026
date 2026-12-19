import type { Metadata } from "next";
import Logo from "@/components/Logo";
import { safeNext } from "@/lib/access";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Förhandsvisning", robots: { index: false, follow: false } };

export default async function KodPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const wrong = params.fel === "1";
  const next = safeNext(params.till);

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-sm bg-panel rounded-2xl shadow-lg p-7">
        <Logo height={40} />
        <h1 className="font-display font-bold text-2xl tracking-tight mt-6">{SITE.title}</h1>
        <p className="text-sm text-muted mt-2 leading-relaxed">
          Kartan är inte släppt än. Ange koden du har fått för att förhandsgranska den.
        </p>
        <form action="/api/kod" method="post" className="mt-5">
          <input type="hidden" name="till" value={next} />
          <label htmlFor="kod" className="block text-xs font-semibold mb-1.5">
            Kod
          </label>
          <input
            id="kod"
            name="kod"
            type="password"
            autoComplete="off"
            autoCapitalize="none"
            autoFocus
            required
            aria-invalid={wrong}
            aria-describedby={wrong ? "kod-fel" : undefined}
            className="w-full h-11 px-3.5 rounded-lg border border-line bg-paper text-[16px] outline-none focus:border-ink"
          />
          {wrong && (
            <p id="kod-fel" className="text-sm text-accent mt-2">
              Koden stämmer inte. Kontrollera stavningen och försök igen.
            </p>
          )}
          <button
            type="submit"
            className="mt-4 w-full h-11 rounded-full bg-ink text-panel text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            Öppna kartan
          </button>
        </form>
      </div>
    </main>
  );
}
