"use client";

import Link from "next/link";
import type { Artist } from "@/lib/types";
import { SITE } from "@/lib/site";
import { useT } from "@/lib/i18n";
import { ArtistFacts, ArtistHeading, DirectionsButton } from "./ArtistDetails";
import ArtistPicture from "./ArtistPicture";
import { ArrowLeftIcon } from "./Icons";
import Logo from "./Logo";

/** Konstnärens egen sida: den som delas och som sökmotorer hittar. */
export default function ArtistPage({ artist }: { artist: Artist }) {
  const t = useT();
  return (
    <div className="min-h-screen bg-panel">
      <header className="sticky top-0 z-10 h-14 bg-panel border-b border-line flex items-center gap-3 px-3 md:px-5">
        <Logo height={30} />
        <div className="w-px h-8 bg-line" />
        <Link href={`/?nr=${artist.id}`} className="inline-flex items-center gap-2 h-11 text-[0.9375rem] font-semibold">
          <ArrowLeftIcon className="w-[1.125rem] h-[1.125rem]" /> <span className="link">{t.showOnMap}</span>
        </Link>
      </header>

      <main className="mx-auto max-w-5xl md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10 md:px-8 md:py-10">
        <ArtistPicture artist={artist} variant="page" eager />
        <div className="px-5 pt-6 pb-10 md:p-0">
          <ArtistHeading artist={artist} as="h1" />
          <ArtistFacts artist={artist} />
          <DirectionsButton artist={artist} className="mt-6 w-full md:w-auto" />
          <p className="text-[0.8125rem] text-muted mt-8">{t.footer(SITE.title, t.dates, SITE.org)}</p>
        </div>
      </main>
    </div>
  );
}
