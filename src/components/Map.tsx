"use client";

import { useEffect, useRef, useState } from "react";
import { APIProvider, Map as GoogleMap, useMap } from "@vis.gl/react-google-maps";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import type { Artist } from "@/lib/types";
import { clusterIcon, pinIcon, type PinIcon } from "@/lib/pin";
import { artistImage } from "@/lib/site";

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
  isDark: boolean;
}

function toGoogleIcon(pin: PinIcon): google.maps.Icon {
  return {
    url: pin.url,
    scaledSize: new google.maps.Size(pin.w, pin.h),
    anchor: new google.maps.Point(pin.ax, pin.ay),
  };
}

const isWide = () => window.matchMedia("(min-width: 768px)").matches;

/** Hämtar konstnärens bild i förväg när pekaren är över nålen, så att panelen öppnas direkt. */
const preloaded = new Set<number>();
function preloadImage(artist: Artist) {
  if (!artist.image || preloaded.has(artist.id)) return;
  preloaded.add(artist.id);
  new window.Image().src = artistImage(artist.id);
}

function MarkerLayer({ all, artists, selectedArtist, onSelectArtist, onBackgroundClick, isFavorite }: MapProps) {
  const map = useMap();
  const markersRef = useRef(new Map<number, google.maps.Marker>());
  const iconStateRef = useRef(new Map<number, string>());
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const selectedId = selectedArtist?.id;

  // Nålarna skapas en gång. Sökning, filter, favoriter och markering ändrar bara det som behövs.
  useEffect(() => {
    if (!map) return;
    const markers = markersRef.current;
    const iconState = iconStateRef.current;
    const bounds = new google.maps.LatLngBounds();

    all.forEach((artist) => {
      const marker = new google.maps.Marker({
        position: { lat: artist.lat, lng: artist.lng },
        title: artist.isHall ? artist.name : `${artist.id} ${artist.name}`,
        icon: toGoogleIcon(pinIcon(artist.id, { hall: artist.isHall })),
        zIndex: artist.isHall ? 500 : undefined,
        optimized: true,
      });
      marker.addListener("click", () => onSelectArtist(artist));
      marker.addListener("mouseover", () => preloadImage(artist));
      markers.set(artist.id, marker);
      iconState.set(artist.id, "");
      bounds.extend({ lat: artist.lat, lng: artist.lng });
    });

    const clusterer = new MarkerClusterer({
      map,
      markers: [],
      renderer: {
        render: ({ count, position }) =>
          new google.maps.Marker({
            position,
            icon: toGoogleIcon(clusterIcon(count)),
            title: `${count} konstnärer`,
            zIndex: Number(google.maps.Marker.MAX_ZINDEX) + count,
          }),
      },
    });
    clustererRef.current = clusterer;

    // Första vyn: hela området med alla nålar.
    map.fitBounds(bounds, { top: 40, right: 32, bottom: 84, left: 32 });
    const clickListener = map.addListener("click", onBackgroundClick);

    return () => {
      clickListener.remove();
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

  // Urvalet. Den valda nålen hålls utanför klungorna så att den alltid syns.
  useEffect(() => {
    const clusterer = clustererRef.current;
    if (!map || !clusterer) return;
    const markers = markersRef.current;
    const visible = artists.flatMap((a) => (a.id === selectedId ? [] : (markers.get(a.id) ?? [])));
    clusterer.clearMarkers(true);
    clusterer.addMarkers(visible);
    if (selectedId !== undefined) markers.get(selectedId)?.setMap(map);
  }, [map, all, artists, selectedId]);

  // Utseendet: bara de nålar som faktiskt bytt läge ritas om.
  useEffect(() => {
    if (!map) return;
    all.forEach((artist) => {
      const marker = markersRef.current.get(artist.id);
      if (!marker) return;
      const selected = selectedId === artist.id;
      const favorite = isFavorite(artist.id);
      const state = `${favorite ? "f" : ""}${selected ? "s" : ""}`;
      if (iconStateRef.current.get(artist.id) === state) return;
      iconStateRef.current.set(artist.id, state);
      marker.setIcon(toGoogleIcon(pinIcon(artist.id, { hall: artist.isHall, favorite, selected })));
      marker.setZIndex(selected ? 1000 : artist.isHall ? 500 : undefined);
    });
  }, [map, all, selectedId, isFavorite]);

  // Flytta kartan till den valda nålen. På mobilen täcker panelen nedre delen av kartan,
  // så nålen läggs i remsan ovanför den.
  useEffect(() => {
    if (!map || !selectedArtist) return;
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
  }, [map, selectedArtist]);

  return null;
}

function UserLocationDot() {
  const map = useMap();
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
      aria-label="Visa var jag är"
      title="Visa var jag är"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4285f4" strokeWidth="2.5" strokeLinecap="round">
        <circle cx="12" cy="12" r="3" fill="#4285f4" />
        <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
      </svg>
    </button>
  );
}

function MapTypeToggle() {
  const map = useMap();
  const [isSatellite, setIsSatellite] = useState(false);

  const toggle = () => {
    if (!map) return;
    map.setMapTypeId(isSatellite ? "roadmap" : "hybrid");
    setIsSatellite(!isSatellite);
  };

  return (
    <button
      onClick={toggle}
      className="fixed top-[calc(var(--top)+12px)] left-3 z-10 h-10 px-4 rounded-full bg-panel shadow-[0_2px_10px_rgb(0_0_0/0.25)] text-sm font-semibold hover:bg-chip transition-colors"
    >
      {isSatellite ? "Karta" : "Satellit"}
    </button>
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
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const [mapLoaded, setMapLoaded] = useState(false);
  // På pekskärm zoomar man med fingrarna; knapparna behövs bara med mus.
  const [touch] = useState(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches);
  // På stora skärmar ligger konstnärspanelen bredvid kartan, inte ovanpå den.
  const frame = `fixed top-[var(--top)] left-0 bottom-0 right-0 ${props.selectedArtist ? "md:right-[var(--side)]" : ""}`;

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
        <div className={`${frame} flex items-center justify-center bg-paper z-10`}>
          <p className="text-sm text-muted">Hämtar kartan…</p>
        </div>
      )}
      <div className={`${frame} z-0`}>
        <APIProvider apiKey={apiKey} language="sv" region="SE" onLoad={() => setMapLoaded(true)}>
          <GoogleMap
            defaultCenter={{ lat: 55.66, lng: 14.15 }}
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
            <MapTypeToggle />
          </GoogleMap>
        </APIProvider>
      </div>
    </>
  );
}
