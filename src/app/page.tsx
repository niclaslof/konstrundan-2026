"use client";

import { useCallback, useMemo, useState } from "react";
import { track } from "@vercel/analytics";
import Header from "@/components/Header";
import SearchBar, { type Filters } from "@/components/SearchBar";
import MapComponent from "@/components/Map";
import ArtistPanel from "@/components/ArtistPanel";
import ArtistList from "@/components/ArtistList";
import RoutePlanner from "@/components/RoutePlanner";
import InfoSheet from "@/components/InfoSheet";
import { HeartIcon, ListIcon } from "@/components/Icons";
import { artists } from "@/data/artists";
import type { Artist } from "@/lib/types";
import { SITE } from "@/lib/site";
import { useFavorites } from "@/lib/useFavorites";
import { useDarkMode } from "@/lib/useDarkMode";
import { useSelectedId } from "@/lib/useSelectedId";

const artistCount = artists.filter((a) => !a.isHall).length;
const byId = new Map(artists.map((a) => [a.id, a]));

const techniques = [
  ...new Set(artists.flatMap((a) => (a.isHall ? [] : (a.technique ?? "").split(",").map((t) => t.trim())))),
]
  .filter(Boolean)
  .map((t) => t[0].toUpperCase() + t.slice(1))
  .sort((a, b) => a.localeCompare(b, "sv"));

function fold(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({ accessible: false, bus: false, favorites: false, technique: "" });
  const [listOpen, setListOpen] = useState(false);
  const [routeOpen, setRouteOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const { favoriteIds, favoriteCount, toggleFavorite, isFavorite } = useFavorites();
  const { isDark, toggle: toggleDark } = useDarkMode();

  const { selectedId, select, clear: closePanel } = useSelectedId();
  const selectedArtist = selectedId === null ? null : (byId.get(selectedId) ?? null);

  const selectArtist = useCallback(
    (artist: Artist) => {
      select(artist.id);
      // Underlag till sammanställningen efter Konstrundan: vilka konstnärer som visas mest.
      track("konstnar_visad", { nr: artist.id, namn: artist.name });
    },
    [select]
  );

  const onlyFavorites = filters.favorites && favoriteCount > 0;

  const filtered = useMemo(() => {
    const q = fold(query.trim());
    const nr = /^\d+$/.test(q) ? Number(q) : null;
    return artists.filter((a) => {
      if (onlyFavorites && !favoriteIds.includes(a.id)) return false;
      if (filters.accessible && !a.accessible) return false;
      if (filters.bus && !a.bus) return false;
      if (SITE.showTechnique && filters.technique && !fold(a.technique ?? "").includes(fold(filters.technique)))
        return false;
      if (!q) return true;
      if (nr !== null) return a.id === nr;
      return (
        fold(a.name).includes(q) ||
        fold(a.location).includes(q) ||
        fold(a.address).includes(q) ||
        (SITE.showTechnique && fold(a.technique ?? "").includes(q))
      );
    });
  }, [query, filters, onlyFavorites, favoriteIds]);

  const favoriteArtists = useMemo(() => artists.filter((a) => favoriteIds.includes(a.id)), [favoriteIds]);

  const bottomButton =
    "pointer-events-auto inline-flex items-center gap-2 h-12 px-5 rounded-full text-[0.9375rem] font-semibold shadow-[0_2px_12px_rgb(0_0_0/0.3)] transition-transform active:scale-[0.97]";

  return (
    <>
      <Header isDark={isDark} onToggleDark={toggleDark} onOpenInfo={() => setInfoOpen(true)} />
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        filters={{ ...filters, favorites: onlyFavorites }}
        onFiltersChange={setFilters}
        favoriteCount={favoriteCount}
        techniques={techniques}
        results={filtered}
        onSelect={(artist) => {
          setQuery("");
          selectArtist(artist);
        }}
      />

      <MapComponent
        all={artists}
        artists={filtered}
        selectedArtist={selectedArtist}
        onSelectArtist={selectArtist}
        onBackgroundClick={closePanel}
        isFavorite={isFavorite}
        isDark={isDark}
      />

      <ArtistList
        artists={filtered}
        total={artists.length}
        isOpen={listOpen}
        onClose={() => setListOpen(false)}
        onSelect={selectArtist}
        isFavorite={isFavorite}
        onToggleFavorite={toggleFavorite}
      />

      <ArtistPanel
        artist={selectedArtist}
        all={artists}
        onSelect={selectArtist}
        onClose={closePanel}
        isFavorite={selectedArtist ? isFavorite(selectedArtist.id) : false}
        onToggleFavorite={() => selectedArtist && toggleFavorite(selectedArtist.id)}
      />

      <RoutePlanner
        favorites={favoriteArtists}
        isOpen={routeOpen}
        onClose={() => setRouteOpen(false)}
        onSelectArtist={(a) => {
          setRouteOpen(false);
          selectArtist(a);
        }}
      />

      <InfoSheet open={infoOpen} onClose={() => setInfoOpen(false)} count={artistCount} />

      <div
        className={`fixed bottom-5 left-[4.5rem] right-3 z-30 gap-2 justify-center pointer-events-none ${
          listOpen ? "hidden md:flex" : "flex"
        } ${selectedArtist ? "md:right-[calc(var(--side)+0.75rem)]" : ""}`}
      >
        <button onClick={() => setListOpen(!listOpen)} className={`${bottomButton} bg-ink text-panel`}>
          <ListIcon className="w-[1.125rem] h-[1.125rem]" />
          {filtered.length === artists.length ? "Lista" : `Lista (${filtered.length})`}
        </button>
        {favoriteCount > 0 && (
          <button onClick={() => setRouteOpen(true)} className={`${bottomButton} bg-oskg-yellow text-black`}>
            <HeartIcon className="w-[1.125rem] h-[1.125rem] text-oskg-red" filled />
            Min runda ({favoriteCount})
          </button>
        )}
      </div>
    </>
  );
}
