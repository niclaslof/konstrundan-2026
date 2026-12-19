"use client";

import { useEffect, useRef, useState } from "react";
import { APIProvider, Map as GoogleMap, useMap } from "@vis.gl/react-google-maps";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import type { Artist } from "@/lib/types";
import { clusterIcon, pinIcon, type PinIcon } from "@/lib/pin";

interface MapProps {
  artists: Artist[];
  selectedArtist: Artist | null;
  onSelectArtist: (artist: Artist) => void;
  isFavorite: (id: number) => boolean;
}

function toGoogleIcon(pin: PinIcon): google.maps.Icon {
  return {
    url: pin.url,
    scaledSize: new google.maps.Size(pin.w, pin.h),
    anchor: new google.maps.Point(pin.ax, pin.ay),
  };
}

function MarkerLayer({ artists, selectedArtist, onSelectArtist, isFavorite }: MapProps) {
  const map = useMap();
  const markersRef = useRef(new Map<number, google.maps.Marker>());
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const fittedRef = useRef(false);

  // Första gången: visa hela området med alla nålar.
  useEffect(() => {
    if (!map || fittedRef.current || artists.length === 0) return;
    const bounds = new google.maps.LatLngBounds();
    artists.forEach((a) => bounds.extend({ lat: a.lat, lng: a.lng }));
    map.fitBounds(bounds, 48);
    fittedRef.current = true;
  }, [map, artists]);

  useEffect(() => {
    if (map && selectedArtist) {
      map.panTo({ lat: selectedArtist.lat, lng: selectedArtist.lng });
      if ((map.getZoom() ?? 0) < 13) map.setZoom(13);
    }
  }, [map, selectedArtist]);

  // Nålarna skapas om när urvalet ändras, inte när en favorit eller markering ändras.
  useEffect(() => {
    if (!map) return;
    const markers = markersRef.current;

    artists.forEach((artist) => {
      const marker = new google.maps.Marker({
        position: { lat: artist.lat, lng: artist.lng },
        title: artist.isHall ? artist.name : `${artist.id} ${artist.name}`,
        icon: toGoogleIcon(pinIcon(artist.id, { hall: artist.isHall })),
        zIndex: artist.isHall ? 500 : undefined,
        optimized: true,
      });
      marker.addListener("click", () => onSelectArtist(artist));
      markers.set(artist.id, marker);
    });

    const clusterer = new MarkerClusterer({
      map,
      markers: [...markers.values()],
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

    return () => {
      clusterer.clearMarkers();
      markers.forEach((m) => m.setMap(null));
      markers.clear();
    };
  }, [map, artists, onSelectArtist]);

  useEffect(() => {
    if (!map) return;
    artists.forEach((artist) => {
      const marker = markersRef.current.get(artist.id);
      if (!marker) return;
      const selected = selectedArtist?.id === artist.id;
      marker.setIcon(
        toGoogleIcon(pinIcon(artist.id, { hall: artist.isHall, favorite: isFavorite(artist.id), selected }))
      );
      marker.setZIndex(selected ? 1000 : artist.isHall ? 500 : undefined);
    });
  }, [map, artists, selectedArtist, isFavorite]);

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
      className="fixed bottom-5 left-3 z-10 w-11 h-11 rounded-full bg-panel shadow-lg flex items-center justify-center hover:bg-chip transition-colors"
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
      className="fixed top-[calc(var(--top)+10px)] right-3 z-10 h-9 px-3.5 rounded-full bg-panel shadow-md text-xs font-semibold hover:bg-chip transition-colors"
    >
      {isSatellite ? "Karta" : "Satellit"}
    </button>
  );
}

const MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#f4f1ec" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f4f1ec" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#6a655f" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#e2ddd5" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#bcd3e3" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#dde8d0" }] },
  { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];

export default function MapComponent(props: MapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const [mapLoaded, setMapLoaded] = useState(false);
  const frame = "fixed top-[var(--top)] left-0 right-0 bottom-0";

  if (!apiKey) {
    return (
      <div className={`${frame} flex items-center justify-center bg-chip p-6`}>
        <div className="text-center p-6 bg-panel rounded-2xl shadow-lg max-w-sm">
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
          <p className="text-sm text-muted">Laddar kartan…</p>
        </div>
      )}
      <div className={`${frame} z-0`}>
        <APIProvider apiKey={apiKey} language="sv" region="SE" onLoad={() => setMapLoaded(true)}>
          <GoogleMap
            defaultCenter={{ lat: 55.66, lng: 14.15 }}
            defaultZoom={10}
            gestureHandling="greedy"
            mapTypeControl={false}
            zoomControl={true}
            streetViewControl={false}
            fullscreenControl={false}
            clickableIcons={false}
            className="w-full h-full"
            styles={MAP_STYLES}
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
