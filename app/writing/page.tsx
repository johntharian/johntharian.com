import type { Metadata } from "next";
import { EntryRow, SectionHeading } from "@/components/entry-row";
import { PageHeader } from "@/components/page-header";
import { getAllPosts } from "@/lib/content";

export const metadata: Metadata = {
  title: "Writing",
  description: "Notes on engineering, systems and whatever I'm building.",
};

export default function WritingPage() {
  const posts = getAllPosts();

  return (
    <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
      <PageHeader
        title="Writing"
        subtitle="Notes on things I've built and problems that took longer to solve than they should have."
      />

      <div className="mt-12">
        {posts.length === 0 ? (
          <p className="text-sm text-dim">Nothing published yet.</p>
        ) : (
          <>
            <SectionHeading label="ALL POSTS" count={posts.length} />
            <ul className="border-t border-rule">
              {posts.map((p, i) => (
                <EntryRow
                  key={p.slug}
                  entry={p}
                  href={`/writing/${p.slug}`}
                  index={i}
                  meta={`${p.readingMinutes} MIN`}
                />
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
