"use client";

import { useState } from "react";
import type { Artist } from "@/lib/types";
import { CloseIcon, PinIcon, RouteIcon } from "./Icons";

interface RoutePlannerProps {
  favorites: Artist[];
  isOpen: boolean;
  onClose: () => void;
  onSelectArtist: (artist: Artist) => void;
}

function optimizeRoute(artists: Artist[], startLat?: number, startLng?: number): Artist[] {
  if (artists.length <= 1) return artists;

  const remaining = [...artists];
  const route: Artist[] = [];

  // If we have a start position, find nearest to that first
  if (startLat !== undefined && startLng !== undefined) {
    let nearestIdx = 0;
    let nearestDist = Infinity;
    remaining.forEach((a, i) => {
      const dist = Math.sqrt(Math.pow(a.lat - startLat, 2) + Math.pow(a.lng - startLng, 2));
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = i;
      }
    });
    route.push(remaining.splice(nearestIdx, 1)[0]);
  } else {
    route.push(remaining.shift()!);
  }

  // Nearest-neighbor for rest
  while (remaining.length > 0) {
    const last = route[route.length - 1];
    let nearestIdx = 0;
    let nearestDist = Infinity;
    remaining.forEach((a, i) => {
      const dist = Math.sqrt(Math.pow(a.lat - last.lat, 2) + Math.pow(a.lng - last.lng, 2));
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = i;
      }
    });
    route.push(remaining.splice(nearestIdx, 1)[0]);
  }

  return route;
}

function calcDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function totalRouteDistance(route: Artist[]): number {
  let total = 0;
  for (let i = 0; i < route.length - 1; i++) {
    total += calcDistance(route[i].lat, route[i].lng, route[i + 1].lat, route[i + 1].lng);
  }
  return total;
}

export default function RoutePlanner({
  favorites,
  isOpen,
  onClose,
  onSelectArtist,
}: RoutePlannerProps) {
  // Den sorterade ordningen gäller bara så länge urvalet av favoriter är detsamma.
  const favKey = favorites.map((a) => a.id).join(",");
  const [optimized, setOptimized] = useState<{ key: string; route: Artist[] } | null>(null);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [gettingPos, setGettingPos] = useState(false);

  const route = optimized?.key === favKey ? optimized.route : favorites;
  const distance = route.length > 1 ? totalRouteDistance(route) : 0;
  const driveTime = Math.round((distance / 50) * 60);

  const handleGetPosition = () => {
    setGettingPos(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGettingPos(false);
      },
      () => setGettingPos(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleOptimize = () => {
    setOptimized({ key: favKey, route: optimizeRoute(favorites, userPos?.lat, userPos?.lng) });
  };

  const handleOpenGoogleMaps = () => {
    if (route.length === 0) return;

    // Koordinater i stället för adresser: flera adresser är vägbeskrivningar.
    const toPoint = (a: Artist) => `${a.lat},${a.lng}`;

    // Google Maps tar högst nio delmål i en länk, så bara de tio första stoppen följer med.
    const stops = route.slice(0, 10);
    const origin = userPos ? `${userPos.lat},${userPos.lng}` : toPoint(stops[0]);
    const destination = toPoint(stops[stops.length - 1]);
    const waypointList = userPos ? stops.slice(0, -1) : stops.slice(1, -1);
    const waypoints = waypointList.map(toPoint).join("|");

    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
    if (waypoints) url += `&waypoints=${waypoints}`;

    window.open(url, "_blank");
  };

  if (!isOpen || favorites.length === 0) return null;

  return (
    <>
      <div className="fade-in fixed inset-0 bg-black/40 z-[70]" onClick={onClose} />

      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] max-w-[95vw] max-h-[85vh] bg-panel rounded-xl shadow-[0_20px_60px_rgb(0_0_0/0.35)] z-[71] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between shrink-0 border-b border-line">
          <div>
            <h2 className="text-[1.375rem] leading-tight font-bold tracking-[-0.01em]">Planera din runda</h2>
            <p className="text-sm text-muted mt-0.5">
              {favorites.length} {favorites.length === 1 ? "favorit" : "favoriter"}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Stäng"
            className="w-11 h-11 -mr-3 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-chip"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Start position */}
        <div className="px-5 py-3 border-b border-line shrink-0">
          {userPos ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5">
                <PinIcon className="w-4 h-4" /> Rutten börjar där du är
              </span>
              <button onClick={() => setUserPos(null)} className="link text-sm text-muted hover:text-ink">
                Ta bort
              </button>
            </div>
          ) : (
            <button
              onClick={handleGetPosition}
              disabled={gettingPos}
              className="inline-flex items-center gap-2 h-10 px-3.5 rounded-lg border border-line text-sm font-medium hover:border-ink transition-colors disabled:opacity-50"
            >
              <PinIcon className="w-4 h-4" />
              {gettingPos ? "Hämtar din position…" : "Börja där jag är"}
            </button>
          )}
        </div>

        {/* Stats */}
        {route.length > 1 && (
          <div className="flex gap-6 px-5 py-3 bg-chip border-b border-line shrink-0">
            <div>
              <div className="text-lg font-bold leading-tight tabular-nums">{route.length}</div>
              <div className="text-[0.8125rem] text-muted">Stopp</div>
            </div>
            <div>
              <div className="text-lg font-bold leading-tight tabular-nums">ca {distance.toFixed(0)} km</div>
              <div className="text-[0.8125rem] text-muted">Fågelvägen</div>
            </div>
            <div>
              <div className="text-lg font-bold leading-tight tabular-nums">ca {driveTime} min</div>
              <div className="text-[0.8125rem] text-muted">Körtid</div>
            </div>
          </div>
        )}

        {/* Route list */}
        <div className="overflow-y-auto flex-1 px-2 py-2">
          {route.map((artist, i) => (
            <div
              key={artist.id}
              onClick={() => onSelectArtist(artist)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer hover:bg-chip transition-colors"
            >
              <div className="flex flex-col items-center shrink-0">
                <span className="w-7 h-7 rounded-full bg-ink text-panel flex items-center justify-center text-[0.8125rem] font-bold tabular-nums">
                  {i + 1}
                </span>
                {i < route.length - 1 && <div className="w-0.5 h-4 bg-line mt-1" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold truncate">{artist.name}</div>
                <div className="text-sm text-muted truncate">
                  Nr {artist.id}, {artist.location}
                </div>
              </div>
              {i > 0 && (
                <div className="ml-auto text-sm text-muted shrink-0 tabular-nums">
                  {calcDistance(route[i - 1].lat, route[i - 1].lng, artist.lat, artist.lng).toFixed(1)} km
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="px-5 py-4 border-t border-line flex flex-col gap-2 shrink-0">
          {route.length > 2 && (
            <button
              onClick={handleOptimize}
              className="w-full h-12 rounded-lg border border-line text-[0.9375rem] font-semibold hover:border-ink transition-colors"
            >
              Sortera i kortaste ordning
            </button>
          )}
          <button
            onClick={handleOpenGoogleMaps}
            className="w-full h-12 rounded-lg bg-ink text-panel text-[0.9375rem] font-semibold hover:opacity-85 transition-opacity inline-flex items-center justify-center gap-2"
          >
            <RouteIcon className="w-4 h-4" /> Öppna rutten i Google Maps
          </button>
          {route.length > 10 && (
            <p className="text-[0.8125rem] text-muted text-center">
              Google Maps tar tio stopp åt gången, så länken innehåller de tio första.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
