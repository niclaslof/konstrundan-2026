"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import type { Artist } from "@/lib/types";
import { artistImage } from "@/lib/site";
import { useT } from "@/lib/i18n";
import { Ball, CloseIcon } from "./Icons";

/**
 * Samma ram för alla verk, oavsett om bilden är stående, liggande eller kvadratisk.
 * Verket visas helt, utan beskärning, och hänger mitt på väggen.
 */
const FRAME = {
  /** Konstnärspanelen på kartan. */
  panel: "h-[clamp(200px,34dvh,330px)] md:h-[min(380px,44vh)]",
  /** Konstnärens egen sida. */
  page: "h-[clamp(260px,52dvh,440px)] md:h-[min(640px,72vh)]",
};

export default function ArtistPicture({
  artist,
  variant = "panel",
  eager,
}: {
  artist: Artist;
  variant?: keyof typeof FRAME;
  /** Bilden är det första besökaren ser: hämta den direkt. */
  eager?: boolean;
}) {
  const t = useT();
  const [zoomed, setZoomed] = useState(false);
  // Utan uppkoppling finns kanske bara den lilla bilden sparad: visa den hellre än ingenting.
  const [failedId, setFailedId] = useState<number | null>(null);

  if (!artist.image) {
    return (
      <div className={`art-wall ${FRAME[variant]} flex flex-col items-center justify-center gap-3`}>
        <Ball size={72} />
        {artist.isHall && <p className="text-sm text-muted">{t.groupExhibition}</p>}
      </div>
    );
  }

  const { w, h, tint, blur } = artist.image;
  return (
    <>
      <div className={`art-wall relative ${FRAME[variant]}`} style={{ "--tint": tint } as CSSProperties}>
        <button
          type="button"
          onClick={() => setZoomed(true)}
          aria-label={t.showFullScreen(artist.name)}
          className="absolute inset-0 flex items-center justify-center p-4 md:p-6 cursor-zoom-in"
        >
          <Image
            // Ny bild för varje konstnär, så att den förra aldrig ligger kvar medan nästa laddas.
            key={artist.id}
            src={artistImage(artist.id, failedId === artist.id ? "t" : "m")}
            onError={() => setFailedId(artist.id)}
            alt={t.workBy(artist.name)}
            width={w}
            height={h}
            unoptimized
            placeholder="blur"
            blurDataURL={blur}
            loading={eager ? "eager" : "lazy"}
            fetchPriority="high"
            className="block min-w-0 min-h-0 w-auto h-auto max-w-full max-h-full shadow-[0_1px_2px_rgb(0_0_0/0.2),0_12px_28px_-8px_rgb(0_0_0/0.35)]"
          />
        </button>
      </div>
      {zoomed && <Lightbox artist={artist} onClose={() => setZoomed(false)} />}
    </>
  );
}

function Lightbox({ artist, onClose }: { artist: Artist; onClose: () => void }) {
  const t = useT();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Stäng bara bilden, inte konstnärspanelen bakom.
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  if (!artist.image) return null;
  const { w, h, blur } = artist.image;

  return (
    <div
      role="dialog"
      aria-label={t.workBy(artist.name)}
      onClick={onClose}
      className="fade-in fixed inset-0 z-[90] bg-black flex flex-col cursor-zoom-out"
    >
      <div className="flex-1 min-h-0 flex items-center justify-center p-3 md:p-8">
        <Image
          src={artistImage(artist.id, "l")}
          alt={t.workBy(artist.name)}
          width={w}
          height={h}
          unoptimized
          placeholder="blur"
          blurDataURL={blur}
          loading="eager"
          className="block min-w-0 min-h-0 w-auto h-auto max-w-full max-h-full"
        />
      </div>
      <p className="shrink-0 px-5 pb-5 text-center text-sm text-white/80">{artist.name}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label={t.closeImage}
        className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25"
      >
        <CloseIcon className="w-5 h-5" />
      </button>
    </div>
  );
}
