import type { ReactNode } from "react";
import type { Artist } from "@/lib/types";
import { directionsUrl, displayUrl, SITE, telHref } from "@/lib/site";
import { AccessibleIcon, BusIcon, RouteIcon } from "./Icons";

/** Konstnärens nummer, samma som på nålen och på den tryckta Konstkartan. */
export function NumberTag({ id, className = "" }: { id: number; className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center min-w-9 h-7 px-1.5 rounded-[3px] bg-oskg-yellow text-black text-[0.9375rem] font-bold leading-none tabular-nums ${className}`}
    >
      <span className="sr-only">Nummer </span>
      {id}
    </span>
  );
}

export function ArtistHeading({ artist, as: Tag = "h2" }: { artist: Artist; as?: "h1" | "h2" }) {
  return (
    <div>
      <p className="flex items-center gap-2.5 text-[0.9375rem] text-muted">
        <NumberTag id={artist.id} />
        {artist.location}
      </p>
      <Tag className="mt-2.5 text-[1.875rem] md:text-[2rem] font-bold leading-[1.08] tracking-[-0.015em] text-balance">
        {artist.name}
      </Tag>
      {(artist.accessible || artist.bus) && (
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {artist.accessible && (
            <li className="inline-flex items-center gap-1.5">
              <AccessibleIcon className="w-4 h-4" /> Tillgängligt
            </li>
          )}
          {artist.bus && (
            <li className="inline-flex items-center gap-1.5">
              <BusIcon className="w-4 h-4" /> Tar emot bussar
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.25rem_minmax(0,1fr)] gap-x-3 items-baseline border-t border-line py-3">
      <dt className="text-[0.8125rem] text-muted">{label}</dt>
      <dd className="text-base md:text-[0.9375rem] break-words">{children}</dd>
    </div>
  );
}

/** Adress och kontaktuppgifter, uppställda som på en verksskylt. */
export function ArtistFacts({ artist }: { artist: Artist }) {
  const firstName = artist.name.split(" ")[0];
  return (
    <>
      {artist.isHall && (
        <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">
          Samlingsutställning med ett verk av varje deltagande konstnär. Börja gärna här och åk sedan vidare ut till
          ateljéerna.
        </p>
      )}

      <dl className="mt-5 border-b border-line">
        <Fact label="Adress">
          {artist.address}
          {artist.approx && (
            <span className="block text-[0.8125rem] text-muted mt-0.5">
              Nålen visar byn, följ skyltningen sista biten.
            </span>
          )}
        </Fact>
        {SITE.showTechnique && artist.technique && <Fact label="Teknik">{artist.technique}</Fact>}
        <Fact label="Telefon">
          <a href={telHref(artist.phone)} className="link tabular-nums">
            {artist.phone}
          </a>
        </Fact>
        {artist.email && (
          <Fact label="E-post">
            <a href={`mailto:${artist.email}`} className="link">
              {artist.email}
            </a>
          </Fact>
        )}
        {artist.website && (
          <Fact label="Webb">
            <a href={`https://${artist.website}`} target="_blank" rel="noopener noreferrer" className="link">
              {displayUrl(artist.website)}
            </a>
          </Fact>
        )}
        {artist.instagram && (
          <Fact label="Instagram">
            <a
              href={`https://www.instagram.com/${artist.instagram}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="link"
            >
              @{artist.instagram}
            </a>
          </Fact>
        )}
        {artist.oskgUrl && (
          <Fact label="ÖSKG">
            <a href={artist.oskgUrl} target="_blank" rel="noopener noreferrer" className="link">
              Mer om {firstName} på oskg.se
            </a>
          </Fact>
        )}
      </dl>
    </>
  );
}

export function DirectionsButton({ artist, className = "" }: { artist: Artist; className?: string }) {
  return (
    <a
      href={directionsUrl(artist.lat, artist.lng)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 h-12 px-5 rounded-lg bg-ink text-panel text-[0.9375rem] font-semibold hover:opacity-85 transition-opacity ${className}`}
    >
      <RouteIcon className="w-[1.125rem] h-[1.125rem]" /> Vägbeskrivning
    </a>
  );
}
