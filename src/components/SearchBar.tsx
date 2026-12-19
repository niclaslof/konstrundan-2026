"use client";

import { AccessibleIcon, BusIcon, CloseIcon, HeartIcon, SearchIcon } from "./Icons";
import { SITE } from "@/lib/site";

export interface Filters {
  accessible: boolean;
  bus: boolean;
  favorites: boolean;
  technique: string;
}

interface SearchBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  filters: Filters;
  onFiltersChange: (f: Filters) => void;
  favoriteCount: number;
  techniques: string[];
}

export default function SearchBar({
  query,
  onQueryChange,
  filters,
  onFiltersChange,
  favoriteCount,
  techniques,
}: SearchBarProps) {
  const chip = (on: boolean) =>
    `shrink-0 inline-flex items-center gap-2 h-10 px-3.5 rounded-lg text-sm font-medium border transition-colors ${
      on ? "bg-ink text-panel border-ink" : "bg-panel text-ink border-line hover:border-ink"
    }`;

  return (
    <div className="fixed top-14 left-0 right-0 z-40 h-13 bg-panel border-b border-line">
      <div className="h-full flex items-center gap-2 px-3 md:px-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <label className="relative shrink-0 w-[13.5rem] md:w-72">
          <span className="sr-only">Sök konstnär eller ort</span>
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-[1.125rem] h-[1.125rem] text-muted pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Sök namn eller ort"
            className="w-full h-10 pl-10 pr-3 rounded-lg border border-transparent bg-chip text-base placeholder:text-muted outline-none focus:border-ink focus:bg-panel [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              onClick={() => onQueryChange("")}
              aria-label="Rensa sökningen"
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
            Favoriter ({favoriteCount})
          </button>
        )}
        <button
          onClick={() => onFiltersChange({ ...filters, accessible: !filters.accessible })}
          aria-pressed={filters.accessible}
          className={chip(filters.accessible)}
        >
          <AccessibleIcon className="w-4 h-4" />
          Tillgängligt
        </button>
        <button
          onClick={() => onFiltersChange({ ...filters, bus: !filters.bus })}
          aria-pressed={filters.bus}
          className={chip(filters.bus)}
        >
          <BusIcon className="w-4 h-4" />
          Tar emot bussar
        </button>

        {SITE.showTechnique && techniques.length > 0 && (
          <label className="shrink-0">
            <span className="sr-only">Teknik</span>
            <select
              value={filters.technique}
              onChange={(e) => onFiltersChange({ ...filters, technique: e.target.value })}
              className={`${chip(Boolean(filters.technique))} appearance-none pr-3`}
            >
              <option value="">Alla tekniker</option>
              {techniques.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </div>
  );
}
