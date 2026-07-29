import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article } from "@/components/article";
import { getAllTravel, getTravel, getNeighbours } from "@/lib/content";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllTravel().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const doc = getTravel(slug);
  if (!doc) return {};
  return {
    title: doc.meta.title,
    description: doc.meta.description,
    openGraph: doc.meta.cover ? { images: [doc.meta.cover] } : undefined,
  };
}

export default async function TravelPost({ params }: Params) {
  const { slug } = await params;
  const doc = getTravel(slug);
  if (!doc) notFound();

  return (
    <Article
      meta={doc.meta}
      body={doc.body}
      basePath="/travel"
      neighbours={getNeighbours("travel", slug)}
    />
  );
}
