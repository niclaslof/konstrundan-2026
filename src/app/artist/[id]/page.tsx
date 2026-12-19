import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArtistPage from "@/components/ArtistPage";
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

export default async function Page({ params }: Props) {
  const artist = find((await params).id);
  if (!artist) notFound();
  return <ArtistPage artist={artist} />;
}
