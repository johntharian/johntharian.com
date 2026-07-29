import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Article } from "@/components/article";
import { getAllPosts, getPost, getNeighbours } from "@/lib/content";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const doc = getPost(slug);
  if (!doc) return {};
  return {
    title: doc.meta.title,
    description: doc.meta.description,
  };
}

export default async function PostPage({ params }: Params) {
  const { slug } = await params;
  const doc = getPost(slug);
  if (!doc) notFound();

  return (
    <Article
      meta={doc.meta}
      body={doc.body}
      basePath="/writing"
      neighbours={getNeighbours("posts", slug)}
    />
  );
}
