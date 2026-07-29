import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Mdx } from "@/components/mdx";
import { getAbout } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Software engineer working on security, cross-platform systems and machine learning.",
};

export default function AboutPage() {
  const doc = getAbout();
  if (!doc) notFound();

  return (
    <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
      <div className="flex flex-col gap-8 border-b border-rule pb-8 sm:flex-row sm:items-end">
        <Image
          src="/portrait.jpg"
          alt="John Tharian"
          width={120}
          height={120}
          className="w-24 shrink-0 border border-rule grayscale sm:w-[120px]"
          priority
        />
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            John Tharian
          </h1>
          <p className="mt-3 text-xs tracking-[0.18em] text-dim">
            software engineer · security · ml
          </p>
        </div>
      </div>

      <div className="mt-10">
        <Mdx source={doc.body} />
      </div>
    </div>
  );
}
