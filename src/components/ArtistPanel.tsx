"use client";

import { useEffect, useRef, useState } from "react";
import type { Artist } from "@/lib/types";
import { ArtistFacts, ArtistHeading, DirectionsButton } from "./ArtistDetails";
import ArtistPicture from "./ArtistPicture";
import { CloseIcon, HeartIcon, ShareIcon } from "./Icons";

interface ArtistPanelProps {
  artist: Artist | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

/**
 * Konstnärens verk och uppgifter. Kartan ligger kvar bredvid (ovanför på mobilen)
 * och går att använda, så att man kan gå från nål till nål utan att stänga panelen.
 */
export default function ArtistPanel({ artist, onClose, isFavorite, onToggleFavorite }: ArtistPanelProps) {
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const id = artist?.id;

  useEffect(() => {
    if (id === undefined) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id, onClose]);

  // Ny konstnär: börja överst igen.
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [id]);

  if (!artist) return null;

  const share = async () => {
    const url = `${window.location.origin}/artist/${artist.id}`;
    const title = `${artist.name} – Konstrundan`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Besökaren avbröt delningen.
    }
  };

  const secondary =
    "inline-flex items-center justify-center gap-2 h-12 rounded-lg border border-line text-[0.9375rem] font-semibold hover:border-ink transition-colors";

  return (
    <aside
      role="dialog"
      aria-label={artist.name}
      className="sheet fixed z-[61] flex flex-col bg-panel inset-x-0 bottom-0 rounded-t-2xl overflow-hidden shadow-[0_-10px_40px_rgb(0_0_0/0.22)] md:inset-x-auto md:right-0 md:top-[var(--top)] md:w-[var(--side)] md:rounded-none md:border-l md:border-line md:shadow-none"
    >
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div className="relative">
          <ArtistPicture artist={artist} eager />
          <button
            onClick={onClose}
            aria-label="Stäng"
            className="absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center bg-panel text-ink shadow-[0_1px_6px_rgb(0_0_0/0.25)] hover:bg-chip transition-colors"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-6">
          <ArtistHeading artist={artist} />
          <ArtistFacts artist={artist} />
        </div>
      </div>

      <div className="shrink-0 flex gap-2 border-t border-line bg-panel px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <DirectionsButton artist={artist} className="flex-1 min-w-0" />
        <button onClick={onToggleFavorite} aria-pressed={isFavorite} className={`${secondary} px-4`}>
          <HeartIcon className={`w-[1.125rem] h-[1.125rem] ${isFavorite ? "text-oskg-red" : ""}`} filled={isFavorite} />
          {isFavorite ? "Sparad" : "Spara"}
        </button>
        <button onClick={share} aria-label="Dela" title="Dela" className={`${secondary} w-12 relative`}>
          <ShareIcon className="w-[1.125rem] h-[1.125rem]" />
          {copied && (
            <span
              role="status"
              className="fade-in absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-md bg-ink text-panel text-xs font-medium px-2.5 py-1.5"
            >
              Länken är kopierad
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
