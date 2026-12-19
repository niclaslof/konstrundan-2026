"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import type { Artist } from "@/lib/types";
import { driveBetween, formatMinutes } from "@/lib/drive";
import { formatDistance } from "@/lib/geo";
import { artistImage } from "@/lib/site";
import { ArtistFacts, ArtistHeading, DirectionsButton } from "./ArtistDetails";
import ArtistPicture from "./ArtistPicture";
import { useLang } from "@/lib/i18n";
import { Ball, CheckIcon, CloseIcon, HeartIcon, ShareIcon } from "./Icons";

interface ArtistPanelProps {
  artist: Artist | null;
  /** Alla konstnärer, för "I närheten". */
  all: Artist[];
  onSelect: (artist: Artist) => void;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  isVisited: boolean;
  onToggleVisited: () => void;
}

/** Så långt måste panelen dras nedåt för att stängas. */
const CLOSE_AFTER = 110;

/**
 * Konstnärens verk och uppgifter. Kartan ligger kvar bredvid (ovanför på mobilen)
 * och går att använda, så att man kan gå från nål till nål utan att stänga panelen.
 */
export default function ArtistPanel({
  artist,
  all,
  onSelect,
  onClose,
  isFavorite,
  onToggleFavorite,
  isVisited,
  onToggleVisited,
}: ArtistPanelProps) {
  const { t, lang } = useLang();
  const [copied, setCopied] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; active: boolean | null } | null>(null);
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

  const nearby = useMemo(() => {
    if (!artist) return [];
    // De tre som går fortast att köra till.
    return all
      .filter((a) => a.id !== artist.id)
      .map((a) => ({ artist: a, leg: driveBetween(artist, a) }))
      .sort((a, b) => a.leg.min - b.leg.min || a.leg.km - b.leg.km)
      .slice(0, 3);
  }, [all, artist]);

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

  // Mobilen: dra panelen nedåt för att stänga den. Gäller bara när innehållet står överst,
  // annars är rörelsen en vanlig rullning.
  const setOffset = (px: number, animate: boolean) => {
    const el = panelRef.current;
    if (!el) return;
    el.style.transition = animate ? "transform 0.2s ease-out" : "none";
    el.style.transform = px ? `translateY(${px}px)` : "";
  };
  const onTouchStart = (e: TouchEvent) => {
    if (window.matchMedia("(min-width: 768px)").matches || (scrollRef.current?.scrollTop ?? 0) > 0) {
      drag.current = null;
      return;
    }
    drag.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, active: null };
  };
  const onTouchMove = (e: TouchEvent) => {
    const d = drag.current;
    if (!d || d.active === false) return;
    const dx = e.touches[0].clientX - d.x;
    const dy = e.touches[0].clientY - d.y;
    // Bestäm en gång om det är ett drag nedåt eller något annat.
    if (d.active === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      d.active = dy > 0 && dy > Math.abs(dx);
      if (!d.active) return;
    }
    setOffset(Math.max(0, dy), false);
  };
  const onTouchEnd = (e: TouchEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.active) return;
    if (e.changedTouches[0].clientY - d.y > CLOSE_AFTER) {
      onClose();
    } else {
      setOffset(0, true);
    }
  };

  const secondary =
    "inline-flex items-center justify-center gap-2 h-12 rounded-lg border border-line text-[0.9375rem] font-semibold hover:border-ink transition-colors";

  return (
    <aside
      ref={panelRef}
      role="dialog"
      aria-label={artist.name}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => {
        drag.current = null;
        setOffset(0, true);
      }}
      className="sheet fixed z-[61] flex flex-col bg-panel inset-x-0 bottom-0 rounded-t-2xl overflow-hidden shadow-[0_-10px_40px_rgb(0_0_0/0.22)] md:inset-x-auto md:right-0 md:top-[var(--top)] md:w-[var(--side)] md:rounded-none md:border-l md:border-line md:shadow-none"
    >
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div className="relative">
          <ArtistPicture artist={artist} eager />
          {/* Visar att panelen går att dra ned. */}
          <span
            aria-hidden
            className="md:hidden absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-black/25 dark:bg-white/35 pointer-events-none"
          />
          <button
            onClick={onClose}
            aria-label={t.close}
            className="absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center bg-panel text-ink shadow-[0_1px_6px_rgb(0_0_0/0.25)] hover:bg-chip transition-colors"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-6">
          <ArtistHeading artist={artist} />
          {!artist.isHall && (
            <button
              onClick={onToggleVisited}
              aria-pressed={isVisited}
              className={`mt-4 inline-flex items-center gap-2 h-10 pl-3 pr-4 rounded-lg border text-sm font-semibold transition-colors ${
                isVisited ? "bg-ink text-panel border-ink" : "border-line hover:border-ink"
              }`}
            >
              <CheckIcon className="w-4 h-4" />
              {isVisited ? t.visited : t.markVisited}
            </button>
          )}
          <ArtistFacts artist={artist} />

          <h3 className="mt-7 mb-1 font-bold">{t.nearby}</h3>
          <ul>
            {nearby.map(({ artist: other, leg }) => (
              <li key={other.id} className="border-b border-line last:border-b-0">
                <button
                  onClick={() => onSelect(other)}
                  className="w-full flex items-center gap-3 py-2.5 text-left hover:bg-chip transition-colors"
                >
                  <span className="art-wall w-12 h-12 rounded-[3px] overflow-hidden shrink-0 flex items-center justify-center">
                    {other.image ? (
                      <Image
                        src={artistImage(other.id, "t")}
                        alt=""
                        width={48}
                        height={48}
                        unoptimized
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Ball size={24} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug truncate">{other.name}</span>
                    <span className="block text-sm text-muted truncate">{t.nr(other.id, other.location)}</span>
                  </span>
                  {leg.km < 0.05 ? (
                    <span className="shrink-0 text-sm text-muted">{t.samePlace}</span>
                  ) : (
                    <span className="shrink-0 text-right tabular-nums">
                      <span className="block text-sm font-semibold">{formatMinutes(leg.min)}</span>
                      <span className="block text-[0.8125rem] text-muted">{formatDistance(leg.km, lang)}</span>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[0.8125rem] text-muted">{t.byCar}</p>
        </div>
      </div>

      <div className="shrink-0 flex gap-2 border-t border-line bg-panel px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <DirectionsButton artist={artist} className="flex-1 min-w-0" />
        <button onClick={onToggleFavorite} aria-pressed={isFavorite} className={`${secondary} px-4`}>
          <HeartIcon className={`w-[1.125rem] h-[1.125rem] ${isFavorite ? "text-oskg-red" : ""}`} filled={isFavorite} />
          {isFavorite ? t.saved : t.save}
        </button>
        <button onClick={share} aria-label={t.share} title={t.share} className={`${secondary} w-12 relative`}>
          <ShareIcon className="w-[1.125rem] h-[1.125rem]" />
          {copied && (
            <span
              role="status"
              className="fade-in absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-md bg-ink text-panel text-xs font-medium px-2.5 py-1.5"
            >
              {t.linkCopied}
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
