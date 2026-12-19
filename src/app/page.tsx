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
import SharedRoundPrompt from "@/components/SharedRoundPrompt";
import OfflineSupport from "@/components/OfflineSupport";
import { HeartIcon, ListIcon } from "@/components/Icons";
import { artists } from "@/data/artists";
import type { Artist } from "@/lib/types";
import { SITE } from "@/lib/site";
import { useT } from "@/lib/i18n";
import { useFavorites } from "@/lib/useFavorites";
import { useVisited } from "@/lib/useVisited";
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
  const t = useT();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({
    accessible: false,
    bus: false,
    favorites: false,
    hideVisited: false,
    technique: "",
  });
  const [listOpen, setListOpen] = useState(false);
  const [routeOpen, setRouteOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  // Rundans ordning (konstnärsnummer) och om den ritas på kartan.
  const [order, setOrder] = useState<number[]>([]);
  const [showRoute, setShowRoute] = useState(false);

  const { favoriteIds, favoriteCount, toggleFavorite, addFavorites, isFavorite } = useFavorites();
  const { visitedCount, toggleVisited, isVisited } = useVisited();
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
  const hideVisited = filters.hideVisited && visitedCount > 0;

  const filtered = useMemo(() => {
    const q = fold(query.trim());
    const nr = /^\d+$/.test(q) ? Number(q) : null;
    return artists.filter((a) => {
      if (onlyFavorites && !favoriteIds.includes(a.id)) return false;
      if (hideVisited && isVisited(a.id)) return false;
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
  }, [query, filters, onlyFavorites, hideVisited, favoriteIds, isVisited]);

  // Favoriterna i rundans ordning. De som inte har sorterats än kommer sist, i nummerordning.
  const route = useMemo(() => {
    const rank = (id: number) => {
      const i = order.indexOf(id);
      return i === -1 ? Infinity : i;
    };
    return artists
      .filter((a) => favoriteIds.includes(a.id))
      .sort((a, b) => (rank(a.id) === rank(b.id) ? a.id - b.id : rank(a.id) - rank(b.id)));
  }, [favoriteIds, order]);

  const openList = useCallback(() => setListOpen(true), []);
  const hideRoute = useCallback(() => setShowRoute(false), []);

  const bottomButton =
    "pointer-events-auto inline-flex items-center gap-2 h-12 px-5 rounded-full text-[0.9375rem] font-semibold shadow-[0_2px_12px_rgb(0_0_0/0.3)] transition-transform active:scale-[0.97]";

  return (
    <>
      <Header onOpenInfo={() => setInfoOpen(true)} />
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        filters={{ ...filters, favorites: onlyFavorites, hideVisited }}
        onFiltersChange={setFilters}
        favoriteCount={favoriteCount}
        visitedCount={visitedCount}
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
        isVisited={isVisited}
        route={showRoute && route.length > 1 ? route : null}
        onHideRoute={hideRoute}
        onOpenList={openList}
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
        isVisited={isVisited}
      />

      <ArtistPanel
        artist={selectedArtist}
        all={artists}
        onSelect={selectArtist}
        onClose={closePanel}
        isFavorite={selectedArtist ? isFavorite(selectedArtist.id) : false}
        onToggleFavorite={() => selectedArtist && toggleFavorite(selectedArtist.id)}
        isVisited={selectedArtist ? isVisited(selectedArtist.id) : false}
        onToggleVisited={() => selectedArtist && toggleVisited(selectedArtist.id)}
      />

      <RoutePlanner
        route={route}
        isOpen={routeOpen}
        onClose={() => setRouteOpen(false)}
        onSelectArtist={(a) => {
          setRouteOpen(false);
          selectArtist(a);
        }}
        onReorder={setOrder}
        onShowOnMap={() => {
          setRouteOpen(false);
          closePanel();
          setShowRoute(true);
        }}
      />

      <InfoSheet
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        count={artistCount}
        isDark={isDark}
        onToggleDark={toggleDark}
      />

      <SharedRoundPrompt
        byId={byId}
        onAccept={(shared) => {
          const ids = shared.map((a) => a.id);
          addFavorites(ids);
          setOrder(ids);
          setRouteOpen(true);
        }}
      />

      <OfflineSupport />

      <div
        className={`fixed bottom-5 left-[4.5rem] right-3 z-30 gap-2 justify-center pointer-events-none ${
          listOpen ? "hidden md:flex" : "flex"
        } ${selectedArtist ? "md:right-[calc(var(--side)+0.75rem)]" : ""}`}
      >
        <button onClick={() => setListOpen(!listOpen)} className={`${bottomButton} bg-ink text-panel`}>
          <ListIcon className="w-[1.125rem] h-[1.125rem]" />
          {filtered.length === artists.length ? t.list : t.listCount(filtered.length)}
        </button>
        {favoriteCount > 0 && (
          <button onClick={() => setRouteOpen(true)} className={`${bottomButton} bg-oskg-yellow text-black`}>
            <HeartIcon className="w-[1.125rem] h-[1.125rem] text-oskg-red" filled />
            {t.myRound(favoriteCount)}
          </button>
        )}
      </div>
    </>
  );
}
