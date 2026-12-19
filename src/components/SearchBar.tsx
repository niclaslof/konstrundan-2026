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
    `shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-medium border transition-colors ${
      on ? "bg-ink text-panel border-ink" : "bg-panel text-ink border-line hover:border-muted"
    }`;

  return (
    <div className="fixed top-14 left-0 right-0 z-40 h-12 bg-panel/95 backdrop-blur-sm border-b border-line">
      <div className="h-full flex items-center gap-2 px-3 md:px-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <label className="relative shrink-0 w-44 md:w-64">
          <span className="sr-only">Sök konstnär eller ort</span>
          <SearchIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Sök namn, ort"
            className="w-full h-8 pl-8 pr-7 rounded-full border border-line bg-paper text-[16px] md:text-sm placeholder:text-muted outline-none focus:border-ink [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              onClick={() => onQueryChange("")}
              aria-label="Rensa sökningen"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-muted hover:text-ink"
            >
              <CloseIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </label>

        {favoriteCount > 0 && (
          <button
            onClick={() => onFiltersChange({ ...filters, favorites: !filters.favorites })}
            aria-pressed={filters.favorites}
            className={chip(filters.favorites)}
          >
            <HeartIcon className="w-3.5 h-3.5" filled />
            Favoriter ({favoriteCount})
          </button>
        )}
        <button
          onClick={() => onFiltersChange({ ...filters, accessible: !filters.accessible })}
          aria-pressed={filters.accessible}
          className={chip(filters.accessible)}
        >
          <AccessibleIcon className="w-3.5 h-3.5" />
          Tillgängligt
        </button>
        <button
          onClick={() => onFiltersChange({ ...filters, bus: !filters.bus })}
          aria-pressed={filters.bus}
          className={chip(filters.bus)}
        >
          <BusIcon className="w-3.5 h-3.5" />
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
