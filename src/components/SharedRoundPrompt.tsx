"use client";

import type { Artist } from "@/lib/types";
import { useT } from "@/lib/i18n";
import { useSharedRound } from "@/lib/useSelectedId";

/**
 * När någon öppnar en delad runda (/?runda=2,17,101) får de frågan om konstnärerna
 * ska läggas till bland deras egna favoriter. Inget ändras utan att de svarar ja.
 */
export default function SharedRoundPrompt({
  byId,
  onAccept,
}: {
  byId: Map<number, Artist>;
  onAccept: (artists: Artist[]) => void;
}) {
  const t = useT();
  const { raw, dismiss } = useSharedRound();
  if (raw === null) return null;

  // Bara nummer som finns i årets lista räknas. Allt annat i länken struntas i.
  const artists = [...new Set(raw.split(",").map(Number))].flatMap((id) => byId.get(id) ?? []).slice(0, 60);
  if (artists.length === 0) return null;

  return (
    <>
      <div className="fade-in fixed inset-0 bg-black/40 z-[80]" onClick={dismiss} />
      <div
        role="dialog"
        aria-label={t.sharedRound}
        className="fade-in fixed z-[81] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] max-w-[92vw] max-h-[85vh] overflow-y-auto bg-panel rounded-xl shadow-[0_20px_60px_rgb(0_0_0/0.35)] p-6"
      >
        <h2 className="text-[1.375rem] leading-tight font-bold tracking-[-0.01em]">{t.sharedRound}</h2>
        <p className="text-muted mt-2">{t.sharedRoundBody(artists.length)}</p>
        <ul className="mt-4 border-t border-line">
          {artists.map((artist) => (
            <li key={artist.id} className="flex items-baseline gap-3 py-2 border-b border-line">
              <span className="w-7 shrink-0 font-bold tabular-nums">{artist.id}</span>
              <span className="min-w-0 flex-1 font-semibold truncate">{artist.name}</span>
              <span className="shrink-0 text-sm text-muted">{artist.location}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-col gap-2">
          <button
            onClick={() => {
              onAccept(artists);
              dismiss();
            }}
            className="h-12 rounded-lg bg-ink text-panel text-[0.9375rem] font-semibold hover:opacity-85 transition-opacity"
          >
            {t.addToFavorites}
          </button>
          <button
            onClick={dismiss}
            className="h-12 rounded-lg border border-line text-[0.9375rem] font-semibold hover:border-ink transition-colors"
          >
            {t.noThanks}
          </button>
        </div>
      </div>
    </>
  );
}
