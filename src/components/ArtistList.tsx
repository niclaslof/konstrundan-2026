"use client";

import Image from "next/image";
import type { Artist } from "@/lib/types";
import { artistImage } from "@/lib/site";
import { AccessibleIcon, Ball, BusIcon, CloseIcon, HeartIcon } from "./Icons";

interface ArtistListProps {
  artists: Artist[];
  isOpen: boolean;
  onClose: () => void;
  onSelect: (artist: Artist) => void;
  isFavorite: (id: number) => boolean;
  onToggleFavorite: (id: number) => void;
}

export default function ArtistList({ artists, isOpen, onClose, onSelect, isFavorite, onToggleFavorite }: ArtistListProps) {
  const sorted = [...artists].sort((a, b) => a.id - b.id);

  return (
    <div
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`fixed left-0 top-[var(--top)] bottom-0 w-[88vw] max-w-sm bg-panel z-[55] flex flex-col border-r border-line shadow-xl transition-transform duration-300 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="shrink-0 h-12 px-4 flex items-center justify-between border-b border-line">
        <h2 className="font-semibold text-sm">
          {artists.length} {artists.length === 1 ? "träff" : "träffar"}
        </h2>
        <button
          onClick={onClose}
          aria-label="Stäng listan"
          className="w-9 h-9 -mr-2 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-chip"
        >
          <CloseIcon className="w-5 h-5" />
        </button>
      </div>

      <ul className="overflow-y-auto flex-1">
        {sorted.length === 0 && <li className="px-4 py-6 text-sm text-muted">Inga konstnärer matchar sökningen.</li>}
        {sorted.map((artist) => {
          const fav = isFavorite(artist.id);
          return (
            <li key={artist.id} className="flex items-center border-b border-line">
              <button
                onClick={() => {
                  onSelect(artist);
                  onClose();
                }}
                className="flex-1 min-w-0 flex items-center gap-3 pl-4 pr-1 py-2 text-left hover:bg-chip transition-colors"
              >
                <span className="w-11 h-11 rounded-md bg-chip overflow-hidden shrink-0 flex items-center justify-center">
                  {artist.image ? (
                    <Image
                      src={artistImage(artist.id, true)}
                      alt=""
                      width={44}
                      height={44}
                      unoptimized
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Ball size={22} />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-sm truncate">{artist.name}</span>
                  <span className="flex items-center gap-1.5 text-xs text-muted">
                    <span className="truncate">
                      {artist.isHall ? "Konsthall" : `Nr ${artist.id}`}
                      {artist.location && ` · ${artist.location}`}
                    </span>
                    {artist.accessible && <AccessibleIcon className="w-3.5 h-3.5 shrink-0" />}
                    {artist.bus && <BusIcon className="w-3.5 h-3.5 shrink-0" />}
                  </span>
                </span>
              </button>
              <button
                onClick={() => onToggleFavorite(artist.id)}
                aria-pressed={fav}
                aria-label={fav ? `Ta bort ${artist.name} från favoriter` : `Spara ${artist.name} som favorit`}
                className={`shrink-0 w-11 h-11 flex items-center justify-center transition-colors ${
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
