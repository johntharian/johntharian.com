import type { Metadata } from "next";
import { EntryRow, SectionHeading } from "@/components/entry-row";
import { PageHeader } from "@/components/page-header";
import { getAllTravel } from "@/lib/content";

export const metadata: Metadata = {
  title: "Travel",
  description: "Places I've been and what happened there.",
};

export default function TravelPage() {
  const entries = getAllTravel();
  const years = [...new Set(entries.map((e) => e.year))].sort().reverse();

  return (
    <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
      <PageHeader
        title="Travel"
        subtitle="My first job was remote, so I spent it moving. These are the places that stuck, and what happened in them."
      />

      <div className="mt-12">
        {entries.length === 0 ? (
          <p className="text-sm text-dim">
            Nothing published yet — the first one is still being written.
          </p>
        ) : (
          <div className="space-y-12">
            {years.map((year) => {
              const group = entries.filter((e) => e.year === year);
              return (
                <section key={year}>
                  <SectionHeading label={year} count={group.length} />
                  <ul className="border-t border-rule">
                    {group.map((e, i) => (
                      <EntryRow
                        key={e.slug}
                        entry={e}
                        href={`/travel/${e.slug}`}
                        index={i}
                        meta={e.country ?? e.year}
                      />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
