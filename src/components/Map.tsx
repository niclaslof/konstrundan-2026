"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { APIProvider, Map as GoogleMap, useMap } from "@vis.gl/react-google-maps";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import type { Artist } from "@/lib/types";
import { distanceKm } from "@/lib/geo";
import { useT } from "@/lib/i18n";
import { clusterIcon, pinIcon, type PinIcon } from "@/lib/pin";
import { artistImage } from "@/lib/site";
import { CloseIcon } from "./Icons";

interface MapProps {
  /** Alla konstnärer. Nålarna skapas en gång, av dem. */
  all: Artist[];
  /** De som ska synas just nu (efter sökning och filter). */
  artists: Artist[];
  selectedArtist: Artist | null;
  onSelectArtist: (artist: Artist) => void;
  /** Klick på kartan, utanför nålarna. */
  onBackgroundClick: () => void;
  isFavorite: (id: number) => boolean;
  isVisited: (id: number) => boolean;
  /** Rundan som ska ritas som en linje, i ordning. null: ingen linje. */
  route: Artist[] | null;
  onHideRoute: () => void;
  onOpenList: () => void;
  isDark: boolean;
}

function subscribeOnline(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

/** Om webbläsaren har uppkoppling just nu. */
function useOnline() {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true
  );
}

function toGoogleIcon(pin: PinIcon): google.maps.Icon {
  return {
    url: pin.url,
    scaledSize: new google.maps.Size(pin.w, pin.h),
    anchor: new google.maps.Point(pin.ax, pin.ay),
  };
}

const isWide = () => window.matchMedia("(min-width: 768px)").matches;
const hasMouse = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * Första vyn visar konstnärerna inom den här radien från konsthallen. De få som ligger
 * längre bort (mot Kristianstad och Sjöbo) syns när man zoomar ut, och finns i listan.
 */
const START_RADIUS_KM = 30;

/** Hämtar konstnärens bild i förväg när pekaren är över nålen, så att panelen öppnas direkt. */
const preloaded = new Set<number>();
function preloadImage(artist: Artist) {
  if (!artist.image || preloaded.has(artist.id)) return;
  preloaded.add(artist.id);
  new window.Image().src = artistImage(artist.id);
}

/**
 * Konstnärer som delar adress får nålarna lagda i en liten ring (ca 12 m) runt punkten.
 * Annars ligger de exakt ovanpå varandra och bara den översta går att trycka på.
 * Vägbeskrivningen använder alltid den riktiga koordinaten.
 */
function pinPositions(all: Artist[]) {
  const groups = new Map<string, Artist[]>();
  all.forEach((a) => {
    const key = `${a.lat.toFixed(5)},${a.lng.toFixed(5)}`;
    groups.set(key, [...(groups.get(key) ?? []), a]);
  });
  const positions = new Map<number, { lat: number; lng: number }>();
  groups.forEach((group) => {
    group.forEach((a, i) => {
      if (group.length === 1) {
        positions.set(a.id, { lat: a.lat, lng: a.lng });
        return;
      }
      const angle = (2 * Math.PI * i) / group.length;
      const r = 0.00011;
      positions.set(a.id, {
        lat: a.lat + r * Math.sin(angle),
        lng: a.lng + (r * Math.cos(angle)) / Math.cos((a.lat * Math.PI) / 180),
      });
    });
  });
  return positions;
}

function fitTo(map: google.maps.Map, points: { lat: number; lng: number }[]) {
  const bounds = new google.maps.LatLngBounds();
  points.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }));
  map.fitBounds(
    bounds,
    isWide() ? { top: 48, right: 40, bottom: 88, left: 40 } : { top: 28, right: 14, bottom: 88, left: 14 }
  );
}

function MarkerLayer({
  all,
  artists,
  selectedArtist,
  onSelectArtist,
  onBackgroundClick,
  isFavorite,
  isVisited,
  route,
  isDark,
}: MapProps) {
  const map = useMap();
  const t = useT();
  const markersRef = useRef(new Map<number, google.maps.Marker>());
  const iconStateRef = useRef(new Map<number, string>());
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const lineRef = useRef<google.maps.Polyline | null>(null);
  const clusterTitle = useRef(t.cluster);
  const [hover, setHover] = useState<{ artist: Artist; x: number; y: number } | null>(null);
  const selectedId = selectedArtist?.id;

  useEffect(() => {
    clusterTitle.current = t.cluster;
  }, [t]);

  // Den senast valda konstnären, för läsning när kartan just har laddats.
  const selectedRef = useRef(selectedArtist);
  useEffect(() => {
    selectedRef.current = selectedArtist;
  }, [selectedArtist]);

  // Nålarna skapas en gång. Sökning, filter, favoriter och markering ändrar bara det som behövs.
  useEffect(() => {
    if (!map) return;
    const markers = markersRef.current;
    const iconState = iconStateRef.current;
    const hall = all.find((a) => a.isHall) ?? all[0];
    const positions = pinPositions(all);

    all.forEach((artist) => {
      const marker = new google.maps.Marker({
        position: positions.get(artist.id),
        icon: toGoogleIcon(pinIcon(artist.id, { hall: artist.isHall })),
        zIndex: artist.isHall ? 500 : undefined,
        optimized: true,
      });
      marker.addListener("click", () => {
        setHover(null);
        onSelectArtist(artist);
      });
      // Med mus: visa namnet vid nålen och hämta bilden i förväg.
      marker.addListener("mouseover", (e: google.maps.MapMouseEvent) => {
        if (!hasMouse()) return;
        preloadImage(artist);
        const ev = e.domEvent;
        if ("clientX" in ev) setHover({ artist, x: ev.clientX, y: ev.clientY });
      });
      marker.addListener("mouseout", () => setHover(null));
      markers.set(artist.id, marker);
      iconState.set(artist.id, "");
    });

    const clusterer = new MarkerClusterer({
      map,
      markers: [],
      renderer: {
        render: ({ count, position }) =>
          new google.maps.Marker({
            position,
            icon: toGoogleIcon(clusterIcon(count)),
            title: clusterTitle.current(count),
            zIndex: Number(google.maps.Marker.MAX_ZINDEX) + count,
          }),
      },
    });
    clustererRef.current = clusterer;

    const first = selectedRef.current;
    if (first) {
      // Sidan öppnades med en länk till en konstnär: börja där i stället för i översikten.
      map.setCenter({ lat: first.lat, lng: first.lng });
      map.setZoom(14);
    } else {
      fitTo(
        map,
        all.filter((a) => distanceKm(hall, a) <= START_RADIUS_KM)
      );
    }
    const clickListener = map.addListener("click", onBackgroundClick);
    // När kartan rör sig ligger pekaren inte längre över samma nål.
    const moveListener = map.addListener("bounds_changed", () => setHover(null));

    return () => {
      clickListener.remove();
      moveListener.remove();
      clusterer.clearMarkers();
      clusterer.setMap(null);
      markers.forEach((m) => {
        google.maps.event.clearInstanceListeners(m);
        m.setMap(null);
      });
      markers.clear();
      iconState.clear();
      clustererRef.current = null;
    };
  }, [map, all, onSelectArtist, onBackgroundClick]);

  // Urvalet. Den valda nålen och rundans stopp hålls utanför klungorna så att de alltid syns.
  useEffect(() => {
    const clusterer = clustererRef.current;
    if (!map || !clusterer) return;
    const markers = markersRef.current;
    const loose = new Set(route?.map((a) => a.id));
    if (selectedId !== undefined) loose.add(selectedId);
    const shown = new Set(artists.map((a) => a.id));
    const clustered = artists.flatMap((a) => (loose.has(a.id) ? [] : (markers.get(a.id) ?? [])));
    clusterer.clearMarkers(true);
    clusterer.addMarkers(clustered);
    markers.forEach((marker, id) => {
      if (loose.has(id)) marker.setMap(map);
      // En nål som varken är med i urvalet eller ska visas för sig tas bort från kartan.
      else if (!shown.has(id)) marker.setMap(null);
    });
  }, [map, all, artists, selectedId, route]);

  // Utseendet: bara de nålar som faktiskt bytt läge ritas om.
  useEffect(() => {
    if (!map) return;
    all.forEach((artist) => {
      const marker = markersRef.current.get(artist.id);
      if (!marker) return;
      const selected = selectedId === artist.id;
      const favorite = isFavorite(artist.id);
      const visited = isVisited(artist.id);
      const state = `${favorite ? "f" : ""}${selected ? "s" : ""}${visited ? "v" : ""}`;
      if (iconStateRef.current.get(artist.id) === state) return;
      iconStateRef.current.set(artist.id, state);
      marker.setIcon(toGoogleIcon(pinIcon(artist.id, { hall: artist.isHall, favorite, selected, visited })));
      // Vald överst, sedan favoriter, sedan konsthallen.
      marker.setZIndex(selected ? 1000 : favorite ? 700 : artist.isHall ? 500 : undefined);
    });
  }, [map, all, selectedId, isFavorite, isVisited]);

  // Flytta kartan till den valda nålen. På mobilen täcker panelen nedre delen av kartan,
  // så nålen läggs i remsan ovanför den.
  useEffect(() => {
    if (!map || !selectedArtist) return;

    const go = () => {
      const zoom = Math.max(map.getZoom() ?? 0, 13);
      if ((map.getZoom() ?? 0) < zoom) map.setZoom(zoom);

      const target = new google.maps.LatLng(selectedArtist.lat, selectedArtist.lng);
      const projection = map.getProjection();
      if (projection && !isWide()) {
        const mapHeight = map.getDiv().clientHeight;
        const strip = mapHeight - window.innerHeight * 0.76;
        const pinY = Math.min(64, Math.max(34, strip / 2));
        const point = projection.fromLatLngToPoint(target);
        if (point) {
          const center = projection.fromPointToLatLng(
            new google.maps.Point(point.x, point.y + (mapHeight / 2 - pinY) / 2 ** zoom)
          );
          if (center) {
            map.panTo(center);
            return;
          }
        }
      }
      map.panTo(target);
    };

    if (map.getProjection()) {
      go();
      return;
    }
    // Kartan har just skapats: vänta tills den kan räkna om koordinater till bildpunkter.
    const once = google.maps.event.addListenerOnce(map, "projection_changed", go);
    return () => once.remove();
  }, [map, selectedArtist]);

  // Rundan: en streckad linje mellan stoppen, i ordning. Den går fågelvägen, inte längs vägarna.
  useEffect(() => {
    if (!map || !route || route.length < 2) return;
    const line = new google.maps.Polyline({
      map,
      path: route.map((a) => ({ lat: a.lat, lng: a.lng })),
      strokeOpacity: 0,
      clickable: false,
      zIndex: 1,
    });
    lineRef.current = line;
    fitTo(map, route);
    return () => {
      line.setMap(null);
      lineRef.current = null;
    };
  }, [map, route]);

  useEffect(() => {
    lineRef.current?.setOptions({
      icons: [
        {
          icon: { path: "M 0,-1 0,1", strokeOpacity: 0.9, strokeColor: isDark ? "#ffffff" : "#000000", scale: 3 },
          offset: "0",
          repeat: "13px",
        },
      ],
    });
  }, [map, route, isDark]);

  if (!hover) return null;
  return (
    <div
      className="fixed z-20 pointer-events-none -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-ink text-panel text-sm font-semibold px-2.5 py-1.5 shadow-[0_2px_10px_rgb(0_0_0/0.3)]"
      style={{ left: hover.x, top: hover.y - 22 }}
    >
      {hover.artist.name}
      <span className="font-normal opacity-75">, {hover.artist.location}</span>
    </div>
  );
}

function UserLocationDot() {
  const map = useMap();
  const t = useT();
  const markerRef = useRef<google.maps.Marker | null>(null);
  const posRef = useRef<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!map || !navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const position = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        posRef.current = position;

        if (markerRef.current) {
          markerRef.current.setPosition(position);
        } else {
          markerRef.current = new google.maps.Marker({
            position,
            map,
            icon: {
              url:
                "data:image/svg+xml;charset=UTF-8," +
                encodeURIComponent(
                  `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"><circle cx="11" cy="11" r="10" fill="rgba(66,133,244,0.2)"/><circle cx="11" cy="11" r="6" fill="#4285f4" stroke="white" stroke-width="2.5"/></svg>`
                ),
              scaledSize: new google.maps.Size(22, 22),
              anchor: new google.maps.Point(11, 11),
            },
            zIndex: 999999,
            clickable: false,
          });
        }
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      markerRef.current?.setMap(null);
      markerRef.current = null;
    };
  }, [map]);

  const centerOnMe = () => {
    if (map && posRef.current) {
      map.panTo(posRef.current);
      map.setZoom(13);
    }
  };

  return (
    <button
      onClick={centerOnMe}
      className="fixed bottom-5 left-3 z-10 w-12 h-12 rounded-full bg-panel shadow-[0_2px_10px_rgb(0_0_0/0.25)] flex items-center justify-center hover:bg-chip transition-colors"
      aria-label={t.myLocation}
      title={t.myLocation}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4285f4" strokeWidth="2.5" strokeLinecap="round">
        <circle cx="12" cy="12" r="3" fill="#4285f4" />
        <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
      </svg>
    </button>
  );
}

/** Knapparna uppe till vänster: karta/satellit, och rundan när den visas. */
function MapControls({ routeShown, onHideRoute }: { routeShown: boolean; onHideRoute: () => void }) {
  const map = useMap();
  const t = useT();
  const [isSatellite, setIsSatellite] = useState(false);
  const pill = "h-10 rounded-full bg-panel shadow-[0_2px_10px_rgb(0_0_0/0.25)] text-sm font-semibold";

  const toggle = () => {
    if (!map) return;
    map.setMapTypeId(isSatellite ? "roadmap" : "hybrid");
    setIsSatellite(!isSatellite);
  };

  return (
    <div className="fixed top-[calc(var(--top)+12px)] left-3 z-10 flex gap-2">
      <button onClick={toggle} className={`${pill} px-4 hover:bg-chip transition-colors`}>
        {isSatellite ? t.roadmap : t.satellite}
      </button>
      {routeShown && (
        <span className={`${pill} inline-flex items-center pl-4 pr-1`}>
          {t.roundShown}
          <button
            onClick={onHideRoute}
            aria-label={t.hide}
            title={t.hide}
            className="ml-1 w-8 h-8 rounded-full flex items-center justify-center hover:bg-chip"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </span>
      )}
    </div>
  );
}

/** Ljus karta: neutral grund, så att nålarna och vägarna är det som syns. */
const LIGHT_MAP: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#ecece8" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#ffffff" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#55554f" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#1c1c1a" }] },
  { featureType: "landscape.natural.landcover", elementType: "geometry", stylers: [{ color: "#e3e9d9" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#cfcfc8" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#fbf3bf" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#e2d78f" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#bcd8e8" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4d7187" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#dce7cf" }] },
  { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];

const DARK_MAP: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#1d1d1c" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#141414" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#a6a6a0" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#e9e9e4" }] },
  { featureType: "landscape.natural.landcover", elementType: "geometry", stylers: [{ color: "#1f241d" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#333331" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1d1d1c" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#4a4635" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#1d1d1c" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0d1a22" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#5c7f93" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#1c261b" }] },
  { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];

export default function MapComponent(props: MapProps) {
  const t = useT();
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const [mapLoaded, setMapLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const online = useOnline();
  // På pekskärm zoomar man med fingrarna; knapparna behövs bara med mus.
  const [touch] = useState(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches);
  // På stora skärmar ligger konstnärspanelen bredvid kartan, inte ovanpå den.
  const frame = `fixed top-[var(--top)] left-0 bottom-0 right-0 ${props.selectedArtist ? "md:right-[var(--side)]" : ""}`;
  const routeShown = Boolean(props.route && props.route.length > 1);

  if (!apiKey) {
    return (
      <div className={`${frame} flex items-center justify-center bg-chip p-6`}>
        <div className="text-center p-6 bg-panel rounded-xl max-w-sm">
          <p className="font-semibold mb-1">Kartan kan inte visas</p>
          <p className="text-sm text-muted">
            Google Maps-nyckeln saknas. Lägg in <code className="text-xs">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> i
            Vercel och bygg om. Listan och konstnärssidorna fungerar ändå.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {!mapLoaded && (
        <div className={`${frame} flex items-center justify-center bg-paper z-10 p-6`}>
          {failed ? (
            // Utan uppkoppling kan Google-kartan inte hämtas, men resten av sidan finns sparad.
            <div className="text-center max-w-xs">
              <p className="font-bold text-lg">{t.mapOffline}</p>
              <p className="text-muted mt-1">{t.mapOfflineBody}</p>
              <button
                onClick={props.onOpenList}
                className="mt-4 h-12 px-5 rounded-lg bg-ink text-panel text-[0.9375rem] font-semibold"
              >
                {t.openList}
              </button>
            </div>
          ) : (
            <p className="text-sm text-muted">{t.loadingMap}</p>
          )}
        </div>
      )}
      {/* Kartan är laddad men nätet saknas: nålarna finns kvar, kartbilden kanske inte. */}
      {mapLoaded && !online && (
        <p
          role="status"
          className="fixed z-10 top-[calc(var(--top)+64px)] left-3 right-3 md:right-auto md:max-w-sm rounded-lg bg-ink text-panel text-sm font-medium px-3.5 py-2.5 shadow-[0_2px_10px_rgb(0_0_0/0.3)]"
        >
          {t.offlineBanner}
        </p>
      )}
      <div className={`${frame} z-0`}>
        <APIProvider
          apiKey={apiKey}
          language="sv"
          region="SE"
          onLoad={() => setMapLoaded(true)}
          onError={() => setFailed(true)}
        >
          <GoogleMap
            defaultCenter={{ lat: 55.6, lng: 14.15 }}
            defaultZoom={10}
            gestureHandling="greedy"
            mapTypeControl={false}
            zoomControl={!touch}
            cameraControl={false}
            streetViewControl={false}
            fullscreenControl={false}
            clickableIcons={false}
            className="w-full h-full"
            backgroundColor={props.isDark ? "#1d1d1c" : "#ecece8"}
            styles={props.isDark ? DARK_MAP : LIGHT_MAP}
          >
            <MarkerLayer {...props} />
            <UserLocationDot />
            <MapControls routeShown={routeShown} onHideRoute={props.onHideRoute} />
          </GoogleMap>
        </APIProvider>
      </div>
    </>
  );
}
