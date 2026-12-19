import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtistFacts, ArtistHeading, DirectionsButton } from "@/components/ArtistDetails";
import ArtistPicture from "@/components/ArtistPicture";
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
    <div className="min-h-screen bg-panel">
      <header className="sticky top-0 z-10 h-14 bg-panel border-b border-line flex items-center gap-3 px-3 md:px-5">
        <Logo height={32} />
        <div className="w-px h-8 bg-line" />
        <Link href={`/?nr=${artist.id}`} className="inline-flex items-center gap-2 h-11 text-[0.9375rem] font-semibold">
          <ArrowLeftIcon className="w-[1.125rem] h-[1.125rem]" /> <span className="link">Visa på kartan</span>
        </Link>
      </header>

      <main className="mx-auto max-w-5xl md:grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10 md:px-8 md:py-10">
        <ArtistPicture artist={artist} variant="page" eager />
        <div className="px-5 pt-6 pb-10 md:p-0">
          <ArtistHeading artist={artist} as="h1" />
          <ArtistFacts artist={artist} />
          <DirectionsButton artist={artist} className="mt-6 w-full md:w-auto" />
          <p className="text-[0.8125rem] text-muted mt-8">
            {SITE.title}, {SITE.dates}. {SITE.org}.
          </p>
        </div>
      </main>
    </div>
  );
}
