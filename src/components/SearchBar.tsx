"use client";

import { useState } from "react";
import type { Artist } from "@/lib/types";
import { AccessibleIcon, BusIcon, CheckIcon, CloseIcon, HeartIcon, SearchIcon } from "./Icons";
import { SITE } from "@/lib/site";
import { useT } from "@/lib/i18n";

export interface Filters {
  accessible: boolean;
  bus: boolean;
  favorites: boolean;
  /** Visa bara ateljéer som inte är avbockade. */
  hideVisited: boolean;
  technique: string;
}

interface SearchBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  filters: Filters;
  onFiltersChange: (f: Filters) => void;
  favoriteCount: number;
  visitedCount: number;
  techniques: string[];
  /** Konstnärerna som matchar sökningen och filtren. */
  results: Artist[];
  onSelect: (artist: Artist) => void;
}

/** Så många förslag visas under sökfältet. Resten finns i listan. */
const MAX_SUGGESTIONS = 6;

export default function SearchBar({
  query,
  onQueryChange,
  filters,
  onFiltersChange,
  favoriteCount,
  visitedCount,
  techniques,
  results,
  onSelect,
}: SearchBarProps) {
  const t = useT();
  const [focused, setFocused] = useState(false);
  const suggestions = focused && query.trim() ? results.slice(0, MAX_SUGGESTIONS) : null;

  const choose = (artist: Artist) => {
    (document.activeElement as HTMLElement | null)?.blur();
    onSelect(artist);
  };

  const chip = (on: boolean) =>
    `shrink-0 inline-flex items-center gap-2 h-10 px-3.5 rounded-lg text-sm font-medium border transition-colors ${
      on ? "bg-ink text-panel border-ink" : "bg-panel text-ink border-line hover:border-ink"
    }`;

  return (
    <>
      <div className="fixed top-14 left-0 right-0 z-40 h-13 bg-panel border-b border-line">
        <div className="h-full flex items-center gap-2 px-3 md:px-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <label className="relative shrink-0 w-[13.5rem] md:w-72">
            <span className="sr-only">{t.searchLabel}</span>
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-[1.125rem] h-[1.125rem] text-muted pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && suggestions?.length) choose(suggestions[0]);
                if (e.key === "Escape") e.currentTarget.blur();
              }}
              enterKeyHint="search"
              autoComplete="off"
              placeholder={t.searchPlaceholder}
              className="w-full h-10 pl-10 pr-3 rounded-lg border border-transparent bg-chip text-base placeholder:text-muted outline-none focus:border-ink focus:bg-panel [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => onQueryChange("")}
                aria-label={t.clearSearch}
                className="absolute right-0 top-0 w-10 h-10 flex items-center justify-center text-muted hover:text-ink"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            )}
          </label>

          {favoriteCount > 0 && (
            <button
              onClick={() => onFiltersChange({ ...filters, favorites: !filters.favorites })}
              aria-pressed={filters.favorites}
              className={chip(filters.favorites)}
            >
              <HeartIcon className="w-4 h-4 text-oskg-red" filled />
              {t.favorites(favoriteCount)}
            </button>
          )}
          {visitedCount > 0 && (
            <button
              onClick={() => onFiltersChange({ ...filters, hideVisited: !filters.hideVisited })}
              aria-pressed={filters.hideVisited}
              className={chip(filters.hideVisited)}
            >
              <CheckIcon className="w-4 h-4" />
              {t.hideVisited(visitedCount)}
            </button>
          )}
          <button
            onClick={() => onFiltersChange({ ...filters, accessible: !filters.accessible })}
            aria-pressed={filters.accessible}
            className={chip(filters.accessible)}
          >
            <AccessibleIcon className="w-4 h-4" />
            {t.accessible}
          </button>
          <button
            onClick={() => onFiltersChange({ ...filters, bus: !filters.bus })}
            aria-pressed={filters.bus}
            className={chip(filters.bus)}
          >
            <BusIcon className="w-4 h-4" />
            {t.bus}
          </button>

          {SITE.showTechnique && techniques.length > 0 && (
            <label className="shrink-0">
              <span className="sr-only">{t.technique}</span>
              <select
                value={filters.technique}
                onChange={(e) => onFiltersChange({ ...filters, technique: e.target.value })}
                className={`${chip(Boolean(filters.technique))} appearance-none pr-3`}
              >
                <option value="">{t.allTechniques}</option>
                {techniques.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      {/* Förslagen ligger utanför raden, som rullar i sidled och annars skulle klippa dem. */}
      {suggestions && (
        <ul
          aria-label={t.suggestions}
          className="fade-in fixed z-[45] top-[calc(var(--top)+6px)] left-3 md:left-5 w-[min(24rem,calc(100vw-1.5rem))] bg-panel rounded-xl border border-line shadow-[0_12px_40px_rgb(0_0_0/0.22)] overflow-hidden"
        >
          {suggestions.length === 0 && <li className="px-4 py-3.5 text-muted">{t.noSuggestion}</li>}
          {suggestions.map((artist) => (
            <li key={artist.id} className="border-b border-line last:border-b-0">
              <button
                // Fältet ska inte tappa fokus innan klicket har gått fram.
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(artist)}
                className="w-full flex items-baseline gap-3 px-4 py-3 text-left hover:bg-chip transition-colors"
              >
                <span className="w-7 shrink-0 font-bold tabular-nums">{artist.id}</span>
                <span className="min-w-0 flex-1 font-semibold text-base truncate">{artist.name}</span>
                <span className="shrink-0 text-sm text-muted">{artist.location}</span>
              </button>
            </li>
          ))}
          {results.length > MAX_SUGGESTIONS && (
            <li className="px-4 py-2.5 text-sm text-muted bg-chip">
              {t.moreInList(results.length - MAX_SUGGESTIONS)}
            </li>
          )}
        </ul>
      )}
    </>
  );
}
