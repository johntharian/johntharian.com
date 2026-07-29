import type { Metadata } from "next";
import { EntryRow, SectionHeading } from "@/components/entry-row";
import { PageHeader } from "@/components/page-header";
import { getAllProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work",
  description: "Projects — security, embedded ML, real-time systems, IoT.",
};

export default function WorkPage() {
  const projects = getAllProjects();

  // Grouped by year so the list reads as a timeline rather than a pile.
  const years = [...new Set(projects.map((p) => p.year))].sort().reverse();

  return (
    <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
      <PageHeader
        title="Work"
        subtitle="Things I've built — security tooling, machine learning that runs on constrained hardware, real-time systems, and a few pieces of hardware."
      />

      <div className="mt-12 space-y-12">
        {years.map((year) => {
          const group = projects.filter((p) => p.year === year);
          return (
            <section key={year}>
              <SectionHeading label={year} count={group.length} />
              <ul className="border-t border-rule">
                {group.map((p, i) => (
                  <EntryRow
                    key={p.slug}
                    entry={p}
                    href={`/work/${p.slug}`}
                    index={i}
                    meta={`${p.readingMinutes} MIN`}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
