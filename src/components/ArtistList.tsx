"use client";

import Image from "next/image";
import type { Artist } from "@/lib/types";
import { artistImage } from "@/lib/site";
import { AccessibleIcon, Ball, BusIcon, CloseIcon, HeartIcon } from "./Icons";

interface ArtistListProps {
  artists: Artist[];
  total: number;
  isOpen: boolean;
  onClose: () => void;
  onSelect: (artist: Artist) => void;
  isFavorite: (id: number) => boolean;
  onToggleFavorite: (id: number) => void;
}

export default function ArtistList({
  artists,
  total,
  isOpen,
  onClose,
  onSelect,
  isFavorite,
  onToggleFavorite,
}: ArtistListProps) {
  const sorted = [...artists].sort((a, b) => a.id - b.id);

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
          {artists.length === total ? `${total} platser` : `${artists.length} av ${total}`}
        </h2>
        <button
          onClick={onClose}
          aria-label="Stäng listan"
          className="w-11 h-11 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-chip"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      <ul className="overflow-y-auto overscroll-contain flex-1">
        {sorted.length === 0 && (
          <li className="px-4 py-6 text-muted">Ingen konstnär matchar. Prova ett annat namn eller en annan ort.</li>
        )}
        {sorted.map((artist) => {
          const fav = isFavorite(artist.id);
          return (
            <li key={artist.id} className="flex items-stretch border-b border-line">
              <button
                onClick={() => {
                  onSelect(artist);
                  onClose();
                }}
                className="flex-1 min-w-0 flex items-center gap-3 pl-4 pr-1 py-2.5 text-left hover:bg-chip transition-colors"
              >
                <span className="w-7 shrink-0 text-[0.9375rem] font-bold tabular-nums">{artist.id}</span>
                <span className="art-wall w-14 h-14 rounded-[3px] overflow-hidden shrink-0 flex items-center justify-center">
                  {artist.image ? (
                    <Image
                      src={artistImage(artist.id, "t")}
                      alt=""
                      width={56}
                      height={56}
                      unoptimized
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Ball size={26} />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-base leading-snug truncate">{artist.name}</span>
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <span className="truncate">{artist.location}</span>
                    {artist.accessible && <AccessibleIcon className="w-3.5 h-3.5 shrink-0" />}
                    {artist.bus && <BusIcon className="w-3.5 h-3.5 shrink-0" />}
                  </span>
                </span>
              </button>
              <button
                onClick={() => onToggleFavorite(artist.id)}
                aria-pressed={fav}
                aria-label={fav ? `Ta bort ${artist.name} från favoriter` : `Spara ${artist.name} som favorit`}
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
