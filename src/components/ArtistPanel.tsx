"use client";

import { useEffect, useState } from "react";
import type { Artist } from "@/lib/types";
import { ArtistFacts, ArtistHeading, ArtistPicture, DirectionsButton, OskgLink } from "./ArtistDetails";
import { CloseIcon, HeartIcon, ShareIcon } from "./Icons";

interface ArtistPanelProps {
  artist: Artist | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export default function ArtistPanel({ artist, onClose, isFavorite, onToggleFavorite }: ArtistPanelProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!artist) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [artist, onClose]);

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

  const round =
    "w-10 h-10 rounded-full flex items-center justify-center bg-panel/95 text-ink shadow-md hover:bg-panel transition-colors";

  return (
    <>
      <div className="fixed inset-0 bg-black/45 z-[60]" onClick={onClose} />
      <aside
        role="dialog"
        aria-label={artist.name}
        className="fixed z-[61] bg-panel overflow-y-auto shadow-2xl inset-x-0 bottom-0 max-h-[88vh] rounded-t-2xl md:inset-x-auto md:right-0 md:top-0 md:bottom-0 md:max-h-none md:w-[440px] md:rounded-none"
      >
        <div className="relative">
          <ArtistPicture artist={artist} compact />
          <button onClick={onClose} aria-label="Stäng" className={`${round} absolute top-3 right-3`}>
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 pb-8">
          <ArtistHeading artist={artist} />
          <ArtistFacts artist={artist} />

          <div className="flex flex-wrap items-center gap-2 mt-6">
            <DirectionsButton artist={artist} />
            <button
              onClick={onToggleFavorite}
              aria-pressed={isFavorite}
              className={`inline-flex items-center gap-2 h-11 px-4 rounded-full text-sm font-semibold border transition-colors ${
                isFavorite ? "bg-oskg-red border-oskg-red text-white" : "border-line hover:border-muted"
              }`}
            >
              <HeartIcon className="w-4 h-4" filled={isFavorite} />
              {isFavorite ? "Sparad" : "Spara"}
            </button>
            <button
              onClick={share}
              className="inline-flex items-center gap-2 h-11 px-4 rounded-full text-sm font-semibold border border-line hover:border-muted transition-colors"
            >
              <ShareIcon className="w-4 h-4" />
              {copied ? "Länk kopierad" : "Dela"}
            </button>
          </div>

          <div className="mt-5">
            <OskgLink artist={artist} />
          </div>
        </div>
      </aside>
    </>
  );
}
