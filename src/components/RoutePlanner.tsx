"use client";

import { useState } from "react";
import type { Artist } from "@/lib/types";
import { driveBetween, formatMinutes, quickestOrder } from "@/lib/drive";
import { distanceKm, formatDistance } from "@/lib/geo";
import { useLang } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { CloseIcon, PinIcon, PrintIcon, RouteIcon, ShareIcon } from "./Icons";

interface RoutePlannerProps {
  /** Favoriterna i den ordning rundan körs. */
  route: Artist[];
  isOpen: boolean;
  onClose: () => void;
  onSelectArtist: (artist: Artist) => void;
  /** Ny ordning på rundan, som konstnärsnummer. */
  onReorder: (ids: number[]) => void;
  onShowOnMap: () => void;
}

export default function RoutePlanner({
  route,
  isOpen,
  onClose,
  onSelectArtist,
  onReorder,
  onShowOnMap,
}: RoutePlannerProps) {
  const { t, lang } = useLang();
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [gettingPos, setGettingPos] = useState(false);
  const [copied, setCopied] = useState(false);

  // Körsträcka och körtid mellan stoppen, från tabellen som hämtats från Google Maps.
  const legs = route.map((stop, i) => (i === 0 ? null : driveBetween(route[i - 1], stop)));
  const km = legs.reduce((sum, leg) => sum + (leg?.km ?? 0), 0);
  const minutes = legs.reduce((sum, leg) => sum + (leg?.min ?? 0), 0);
  // Någon sträcka är uppskattad (adressen saknas i tabellen): säg "ca".
  const approx = legs.some((leg) => leg && !leg.exact) ? `${t.approximately} ` : "";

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

  const handleSort = () => {
    if (!userPos) {
      onReorder(quickestOrder(route).map((a) => a.id));
      return;
    }
    // Börja med det stopp som ligger närmast besökaren, och ordna resten efter det.
    const nearest = route.reduce((best, stop) => (distanceKm(userPos, stop) < distanceKm(userPos, best) ? stop : best));
    onReorder(quickestOrder([nearest, ...route.filter((a) => a !== nearest)], true).map((a) => a.id));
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

  // Länken bär bara konstnärsnumren. Mottagaren får frågan om de ska läggas till bland favoriterna.
  const handleShare = async () => {
    const url = `${window.location.origin}/?runda=${route.map((a) => a.id).join(",")}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: t.shareRoundTitle, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Besökaren avbröt delningen.
    }
  };

  if (!isOpen || route.length === 0) return null;

  const secondary =
    "h-12 rounded-lg border border-line text-[0.9375rem] font-semibold hover:border-ink transition-colors inline-flex items-center justify-center gap-2";

  return (
    <>
      <div className="fade-in fixed inset-0 bg-black/40 z-[70]" onClick={onClose} />

      <div
        role="dialog"
        aria-label={t.planRound}
        className="fade-in fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] max-w-[95vw] max-h-[88vh] bg-panel rounded-xl shadow-[0_20px_60px_rgb(0_0_0/0.35)] z-[71] overflow-hidden flex flex-col"
      >
        <div className="px-5 py-4 flex items-center justify-between shrink-0 border-b border-line">
          <div>
            <h2 className="text-[1.375rem] leading-tight font-bold tracking-[-0.01em]">{t.planRound}</h2>
            <p className="text-sm text-muted mt-0.5">{t.favoriteCount(route.length)}</p>
          </div>
          <button
            onClick={onClose}
            aria-label={t.close}
            className="w-11 h-11 -mr-3 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-chip"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-line shrink-0">
          {userPos ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5">
                <PinIcon className="w-4 h-4" /> {t.startsHere}
              </span>
              <button onClick={() => setUserPos(null)} className="link text-sm text-muted hover:text-ink">
                {t.remove}
              </button>
            </div>
          ) : (
            <button
              onClick={handleGetPosition}
              disabled={gettingPos}
              className="inline-flex items-center gap-2 h-10 px-3.5 rounded-lg border border-line text-sm font-medium hover:border-ink transition-colors disabled:opacity-50"
            >
              <PinIcon className="w-4 h-4" />
              {gettingPos ? t.gettingPosition : t.startWhereIAm}
            </button>
          )}
        </div>

        {route.length > 1 && (
          <div className="flex gap-6 px-5 py-3 bg-chip border-b border-line shrink-0">
            <div>
              <div className="text-lg font-bold leading-tight tabular-nums">{route.length}</div>
              <div className="text-[0.8125rem] text-muted">{t.stops}</div>
            </div>
            <div>
              <div className="text-lg font-bold leading-tight tabular-nums">
                {approx}
                {formatDistance(km, lang)}
              </div>
              <div className="text-[0.8125rem] text-muted">{t.driveDistance}</div>
            </div>
            <div>
              <div className="text-lg font-bold leading-tight tabular-nums">
                {approx}
                {formatMinutes(minutes)}
              </div>
              <div className="text-[0.8125rem] text-muted">{t.driveTime}</div>
            </div>
          </div>
        )}

        <ol className="overflow-y-auto flex-1 px-2 py-2">
          {route.map((artist, i) => {
            const leg = legs[i];
            return (
              <li key={artist.id}>
                <button
                  onClick={() => onSelectArtist(artist)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-chip transition-colors"
                >
                  <span className="flex flex-col items-center shrink-0">
                    <span className="w-7 h-7 rounded-full bg-ink text-panel flex items-center justify-center text-[0.8125rem] font-bold tabular-nums">
                      {i + 1}
                    </span>
                    {i < route.length - 1 && <span className="w-0.5 h-4 bg-line mt-1" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold truncate">{artist.name}</span>
                    <span className="block text-sm text-muted truncate">{t.nr(artist.id, artist.location)}</span>
                  </span>
                  {leg &&
                    (leg.km < 0.05 ? (
                      <span className="ml-auto shrink-0 text-sm text-muted">{t.samePlace}</span>
                    ) : (
                      <span className="ml-auto shrink-0 text-right tabular-nums">
                        <span className="block text-sm font-semibold">{formatMinutes(leg.min)}</span>
                        <span className="block text-[0.8125rem] text-muted">{formatDistance(leg.km, lang)}</span>
                      </span>
                    ))}
                </button>
              </li>
            );
          })}
          {route.length > 1 && <li className="px-3 pt-2 pb-1 text-[0.8125rem] text-muted">{t.routeNote}</li>}
        </ol>

        <div className="px-5 py-4 border-t border-line flex flex-col gap-2 shrink-0">
          {route.length > 2 && (
            <button onClick={handleSort} className={`${secondary} w-full`}>
              {t.sortShortest}
            </button>
          )}
          <div className="flex gap-2">
            {route.length > 1 && (
              <button onClick={onShowOnMap} className={`${secondary} flex-1 min-w-0 px-2`}>
                {t.showRoundOnMap}
              </button>
            )}
            <button
              onClick={handleShare}
              title={t.shareRound}
              className={`${secondary} relative ${route.length > 1 ? "w-12" : "flex-1"}`}
            >
              <ShareIcon className="w-4 h-4" />
              {route.length > 1 ? <span className="sr-only">{t.shareRound}</span> : t.shareRound}
              {copied && (
                <span
                  role="status"
                  className="fade-in absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-md bg-ink text-panel text-xs font-medium px-2.5 py-1.5"
                >
                  {t.linkCopied}
                </span>
              )}
            </button>
            <button onClick={() => window.print()} title={t.printRound} className={`${secondary} w-12`}>
              <PrintIcon className="w-4 h-4" />
              <span className="sr-only">{t.printRound}</span>
            </button>
          </div>
          <button
            onClick={handleOpenGoogleMaps}
            className="w-full h-12 rounded-lg bg-ink text-panel text-[0.9375rem] font-semibold hover:opacity-85 transition-opacity inline-flex items-center justify-center gap-2"
          >
            <RouteIcon className="w-4 h-4" /> {t.openInGoogleMaps}
          </button>
          {route.length > 10 && <p className="text-[0.8125rem] text-muted text-center">{t.tenStops}</p>}
        </div>
      </div>

      {/* Syns bara på utskriften: rundan som en lista att ha med i bilen. */}
      <section className="print-sheet">
        <h1>
          {SITE.title}: {t.printTitle}
        </h1>
        <p className="print-meta">
          {t.dates}. {t.stops}: {route.length}
          {route.length > 1 && `. ${t.driveDistance}: ${approx}${formatDistance(km, lang)}. ${t.driveTime}: ${approx}${formatMinutes(minutes)}`}
          .
        </p>
        <table>
          <thead>
            <tr>
              <th>{t.printStop}</th>
              <th>{t.number}</th>
              <th>{t.address}</th>
              <th>{t.phone}</th>
              <th>{t.printFromPrevious}</th>
            </tr>
          </thead>
          <tbody>
            {route.map((artist, i) => {
              const leg = legs[i];
              return (
                <tr key={artist.id}>
                  <td>{i + 1}</td>
                  <td>{artist.id}</td>
                  <td>
                    <strong>{artist.name}</strong>
                    <br />
                    {artist.address}
                  </td>
                  <td>{artist.phone}</td>
                  <td>{leg ? (leg.km < 0.05 ? t.samePlace : `${formatMinutes(leg.min)}, ${formatDistance(leg.km, lang)}`) : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="print-note">
          {t.routeNote} {SITE.org}, {SITE.orgUrl.replace("https://", "")}.
        </p>
      </section>
    </>
  );
}
