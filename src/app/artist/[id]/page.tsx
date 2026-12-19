import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtistFacts, ArtistHeading, ArtistPicture, DirectionsButton, OskgLink } from "@/components/ArtistDetails";
import { ArrowLeftIcon } from "@/components/Icons";
import Logo from "@/components/Logo";
import { artists } from "@/data/artists";
import { artistImage, SITE } from "@/lib/site";

interface Props {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return artists.map((a) => ({ id: String(a.id) }));
}

function find(id: string) {
  return artists.find((a) => String(a.id) === id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const artist = find((await params).id);
  if (!artist) return { title: "Konstnären finns inte" };
  const description = `${artist.name} deltar i ${SITE.title}, ${SITE.dates}. ${artist.address}.`;
  return {
    title: artist.name,
    description,
    openGraph: {
      title: `${artist.name} – ${SITE.title}`,
      description,
      images: artist.image
        ? [{ url: artistImage(artist.id), width: artist.image.w, height: artist.image.h }]
        : undefined,
    },
  };
}

export default async function ArtistPage({ params }: Props) {
  const artist = find((await params).id);
  if (!artist) notFound();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 h-14 bg-panel border-b border-line flex items-center gap-3 px-3 md:px-5">
        <Logo height={32} />
        <div className="w-px h-8 bg-line" />
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold hover:text-accent">
          <ArrowLeftIcon className="w-4 h-4" /> Till kartan
        </Link>
      </header>

      <main className="max-w-2xl mx-auto md:py-8">
        <div className="bg-panel md:rounded-2xl md:shadow-sm overflow-hidden">
          <ArtistPicture artist={artist} priority />
          <div className="p-5 md:p-8">
            <ArtistHeading artist={artist} as="h1" />
            <ArtistFacts artist={artist} />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mt-6">
              <DirectionsButton artist={artist} />
              <OskgLink artist={artist} />
            </div>
          </div>
        </div>
        <p className="text-xs text-muted text-center py-6 px-5">
          {SITE.title} · {SITE.dates} · {SITE.org}
        </p>
      </main>
    </div>
  );
}
