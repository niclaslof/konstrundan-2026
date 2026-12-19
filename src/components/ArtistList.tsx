"use client";

import Image from "next/image";
import { useMemo, useState, type CSSProperties } from "react";
import type { Artist } from "@/lib/types";
import { distanceKm, formatDistance } from "@/lib/geo";
import { useLang } from "@/lib/i18n";
import { artistImage } from "@/lib/site";
import { useUserPosition } from "@/lib/useUserPosition";
import { AccessibleIcon, Ball, BusIcon, CheckIcon, CloseIcon, HeartIcon } from "./Icons";

interface ArtistListProps {
  artists: Artist[];
  total: number;
  isOpen: boolean;
  onClose: () => void;
  onSelect: (artist: Artist) => void;
  isFavorite: (id: number) => boolean;
  onToggleFavorite: (id: number) => void;
  isVisited: (id: number) => boolean;
}

export default function ArtistList({
  artists,
  total,
  isOpen,
  onClose,
  onSelect,
  isFavorite,
  onToggleFavorite,
  isVisited,
}: ArtistListProps) {
  const { t, lang } = useLang();
  const [view, setView] = useState<"list" | "pictures">("list");
  const [wantNearest, setWantNearest] = useState(false);
  const { position, request } = useUserPosition();
  // "Närmast mig" gäller först när positionen finns. Fram till dess står listan i nummerordning.
  const here = wantNearest && position.status === "ok" ? { lat: position.lat!, lng: position.lng! } : null;

  const sorted = useMemo(() => {
    const rows = artists.map((artist) => ({ artist, km: here ? distanceKm(here, artist) : null }));
    return rows.sort((a, b) => (a.km !== null && b.km !== null ? a.km - b.km : a.artist.id - b.artist.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- here byggs om varje gång; koordinaterna är det som räknas
  }, [artists, here?.lat, here?.lng]);

  // Bildvyn: två spalter där nästa verk alltid läggs i den kortaste, så att ordningen går att följa.
  const columns: (typeof sorted)[] = [[], []];
  const heights = [0, 0];
  for (const row of sorted) {
    const shorter = heights[1] < heights[0] ? 1 : 0;
    columns[shorter].push(row);
    heights[shorter] += (row.artist.image ? row.artist.image.h / row.artist.image.w : 0.75) + 0.3;
  }

  const tab = (on: boolean) =>
    `h-8 px-3 rounded-md text-sm font-semibold transition-colors ${
      on ? "bg-panel text-ink shadow-[0_1px_2px_rgb(0_0_0/0.18)]" : "text-muted hover:text-ink"
    }`;
  const empty = <p className="px-4 py-6 text-muted">{t.noMatch}</p>;
  const pick = (artist: Artist) => {
    onSelect(artist);
    onClose();
  };

  return (
    <div
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`fixed left-0 top-[var(--top)] bottom-0 w-[90vw] max-w-[380px] bg-panel z-[55] flex flex-col border-r border-line transition-transform duration-200 ease-out ${
        isOpen ? "translate-x-0 shadow-[8px_0_30px_rgb(0_0_0/0.12)]" : "-translate-x-full"
      }`}
    >
      <div className="shrink-0 h-13 pl-4 pr-2 flex items-center justify-between border-b border-line">
        <h2 className="font-bold text-base">
          {artists.length === total ? t.places(total) : t.placesOf(artists.length, total)}
        </h2>
        <div role="group" aria-label={t.viewAs} className="ml-auto mr-1 flex p-1 rounded-lg bg-chip">
          <button onClick={() => setView("list")} aria-pressed={view === "list"} className={tab(view === "list")}>
            {t.list}
          </button>
          <button
            onClick={() => setView("pictures")}
            aria-pressed={view === "pictures"}
            className={tab(view === "pictures")}
          >
            {t.pictures}
          </button>
        </div>
        <button
          onClick={onClose}
          aria-label={t.closeList}
          className="w-11 h-11 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-chip"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="shrink-0 px-4 py-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line text-sm">
        <span className="text-muted">{t.sortBy}</span>
        <div role="group" aria-label={t.sortBy} className="flex p-1 rounded-lg bg-chip">
          <button onClick={() => setWantNearest(false)} aria-pressed={!wantNearest} className={tab(!wantNearest)}>
            {t.sortNumber}
          </button>
          <button
            onClick={() => {
              setWantNearest(true);
              request();
            }}
            aria-pressed={wantNearest}
            className={tab(wantNearest)}
          >
            {t.sortNearest}
          </button>
        </div>
        {wantNearest && position.status === "asking" && <p className="w-full text-muted">{t.gettingPosition}</p>}
        {here && <p className="w-full text-[0.8125rem] text-muted">{t.crowFromYou}</p>}
        {wantNearest && position.status === "denied" && (
          <p role="alert" className="w-full text-error">
            {t.positionDenied}
          </p>
        )}
      </div>

      {view === "pictures" && (
        <div className="overflow-y-auto overscroll-contain flex-1 p-3">
          {sorted.length === 0 && empty}
          {/* Varje verk behåller sitt eget format. */}
          <div className="grid grid-cols-2 gap-3 items-start">
            {columns.map((column, index) => (
              <ul key={index} className="min-w-0">
                {column.map(({ artist, km }) => (
                  <li key={artist.id} className="mb-4">
                    <button onClick={() => pick(artist)} className="group block w-full text-left">
                      {artist.image ? (
                        <Image
                          src={artistImage(artist.id, "t")}
                          alt={t.workBy(artist.name)}
                          width={artist.image.w}
                          height={artist.image.h}
                          unoptimized
                          loading="lazy"
                          className={`art-wall block w-full h-auto rounded-[3px] ${isVisited(artist.id) ? "opacity-55" : ""}`}
                          style={{ "--tint": artist.image.tint } as CSSProperties}
                        />
                      ) : (
                        <span className="art-wall flex items-center justify-center aspect-[4/3] rounded-[3px]">
                          <Ball size={40} />
                        </span>
                      )}
                      <span className="mt-1.5 flex items-baseline gap-2">
                        <span className="font-bold tabular-nums">{artist.id}</span>
                        <span className="min-w-0 flex-1 text-sm leading-snug group-hover:underline underline-offset-2">
                          {artist.name}
                          {km !== null && <span className="block text-muted">{formatDistance(km, lang)}</span>}
                        </span>
                        {isVisited(artist.id) && <CheckIcon className="w-3.5 h-3.5 shrink-0 self-center" />}
                        {isFavorite(artist.id) && (
                          <HeartIcon className="w-3.5 h-3.5 shrink-0 self-center text-oskg-red" filled />
                        )}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      )}

      <ul className={`overflow-y-auto overscroll-contain flex-1 ${view === "list" ? "" : "hidden"}`}>
        {sorted.length === 0 && <li>{empty}</li>}
        {sorted.map(({ artist, km }) => {
          const fav = isFavorite(artist.id);
          const visited = isVisited(artist.id);
          return (
            <li key={artist.id} className="flex items-stretch border-b border-line">
              <button
                onClick={() => pick(artist)}
                className="flex-1 min-w-0 flex items-center gap-3 pl-4 pr-1 py-2.5 text-left hover:bg-chip transition-colors"
              >
                <span className="w-7 shrink-0 text-[0.9375rem] font-bold tabular-nums">{artist.id}</span>
                <span className="art-wall relative w-14 h-14 rounded-[3px] overflow-hidden shrink-0 flex items-center justify-center">
                  {artist.image ? (
                    <Image
                      src={artistImage(artist.id, "t")}
                      alt=""
                      width={56}
                      height={56}
                      unoptimized
                      loading="lazy"
                      className={`w-full h-full object-cover ${visited ? "opacity-45" : ""}`}
                    />
                  ) : (
                    <Ball size={26} />
                  )}
                  {visited && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-7 h-7 rounded-full bg-ink text-panel flex items-center justify-center">
                        <CheckIcon className="w-4 h-4" />
                      </span>
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-base leading-snug truncate">{artist.name}</span>
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <span className="truncate">{artist.location}</span>
                    {visited && <span className="sr-only">{t.visited}</span>}
                    {artist.accessible && <AccessibleIcon className="w-3.5 h-3.5 shrink-0" />}
                    {artist.bus && <BusIcon className="w-3.5 h-3.5 shrink-0" />}
                  </span>
                </span>
                {km !== null && (
                  <span className="shrink-0 text-sm text-muted tabular-nums">{formatDistance(km, lang)}</span>
                )}
              </button>
              <button
                onClick={() => onToggleFavorite(artist.id)}
                aria-pressed={fav}
                aria-label={fav ? t.removeFavorite(artist.name) : t.addFavorite(artist.name)}
                className={`shrink-0 w-12 flex items-center justify-center transition-colors ${
                  fav ? "text-oskg-red" : "text-muted hover:text-ink"
                }`}
              >
                <HeartIcon className="w-5 h-5" filled={fav} />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
