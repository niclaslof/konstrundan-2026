import Image from "next/image";
import type { ReactNode } from "react";
import type { Artist } from "@/lib/types";
import { artistImage, directionsUrl, displayUrl, SITE, telHref } from "@/lib/site";
import {
  AccessibleIcon,
  Ball,
  BusIcon,
  GlobeIcon,
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  RouteIcon,
} from "./Icons";

/** Bilden visas hel, utan beskärning, oavsett om den är stående eller liggande. */
export function ArtistPicture({
  artist,
  priority,
  compact,
}: {
  artist: Artist;
  priority?: boolean;
  /** Lägre bild på mobilen, så att namn och adress syns utan att rulla. */
  compact?: boolean;
}) {
  if (!artist.image) {
    return (
      <div className="h-44 bg-chip flex flex-col items-center justify-center gap-3">
        <Ball size={64} />
        {artist.isHall && <p className="text-sm font-medium text-muted">Samlingsutställning</p>}
      </div>
    );
  }
  const { w, h } = artist.image;
  return (
    <div className="bg-chip flex justify-center">
      <Image
        src={artistImage(artist.id)}
        alt={`Verk av ${artist.name}`}
        width={w}
        height={h}
        unoptimized
        priority={priority}
        className={`block w-auto h-auto max-w-full object-contain ${compact ? "max-h-[40vh] md:max-h-[56vh]" : "max-h-[60vh]"}`}
      />
    </div>
  );
}

function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex gap-3 items-start text-sm">
      <span className="mt-0.5 text-muted shrink-0">{icon}</span>
      <div className="min-w-0 break-words">{children}</div>
    </div>
  );
}

export function ArtistFacts({ artist }: { artist: Artist }) {
  const link = "text-accent hover:underline underline-offset-2";
  return (
    <>
      {(artist.accessible || artist.bus) && (
        <div className="flex flex-wrap gap-2 mb-4">
          {artist.accessible && (
            <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-chip text-xs font-medium">
              <AccessibleIcon className="w-3.5 h-3.5" /> Tillgängligt
            </span>
          )}
          {artist.bus && (
            <span className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full bg-chip text-xs font-medium">
              <BusIcon className="w-3.5 h-3.5" /> Tar emot bussar
            </span>
          )}
        </div>
      )}

      {artist.isHall && (
        <p className="text-sm text-muted leading-relaxed mb-4">
          Samlingsutställning med ett verk av varje deltagande konstnär. Börja gärna här och åk sedan vidare ut till
          ateljéerna.
        </p>
      )}

      <div className="flex flex-col gap-3">
        <Row icon={<PinIcon className="w-4 h-4" />}>
          {artist.address}
          {artist.approx && (
            <span className="block text-xs text-muted mt-0.5">Nålen visar byn, följ skyltningen sista biten.</span>
          )}
        </Row>
        <Row icon={<PhoneIcon className="w-4 h-4" />}>
          <a href={telHref(artist.phone)} className={link}>
            {artist.phone}
          </a>
        </Row>
        {artist.email && (
          <Row icon={<MailIcon className="w-4 h-4" />}>
            <a href={`mailto:${artist.email}`} className={link}>
              {artist.email}
            </a>
          </Row>
        )}
        {artist.website && (
          <Row icon={<GlobeIcon className="w-4 h-4" />}>
            <a href={`https://${artist.website}`} target="_blank" rel="noopener noreferrer" className={link}>
              {displayUrl(artist.website)}
            </a>
          </Row>
        )}
        {artist.instagram && (
          <Row icon={<InstagramIcon className="w-4 h-4" />}>
            <a
              href={`https://www.instagram.com/${artist.instagram}/`}
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              @{artist.instagram}
            </a>
          </Row>
        )}
      </div>
    </>
  );
}

export function ArtistHeading({ artist, as: Tag = "h2" }: { artist: Artist; as?: "h1" | "h2" }) {
  return (
    <div className="mb-4">
      <p className="text-xs font-semibold text-muted mb-1 flex items-center gap-1.5">
        <Ball size={12} />
        {artist.isHall ? "Konsthall" : `Nr ${artist.id}`}
        {artist.location && <span className="font-normal">· {artist.location}</span>}
      </p>
      <Tag className="font-display font-bold text-2xl md:text-[1.75rem] leading-tight tracking-tight">{artist.name}</Tag>
      {SITE.showTechnique && artist.technique && <p className="text-sm text-muted mt-1">{artist.technique}</p>}
    </div>
  );
}

export function DirectionsButton({ artist }: { artist: Artist }) {
  return (
    <a
      href={directionsUrl(artist.lat, artist.lng)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-ink text-panel text-sm font-semibold hover:opacity-90 transition-opacity"
    >
      <RouteIcon className="w-4 h-4" /> Vägbeskrivning
    </a>
  );
}

export function OskgLink({ artist }: { artist: Artist }) {
  if (!artist.oskgUrl) return null;
  return (
    <a
      href={artist.oskgUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 text-sm text-accent hover:underline underline-offset-2"
    >
      Mer om {artist.name.split(" ")[0]} på oskg.se
    </a>
  );
}
