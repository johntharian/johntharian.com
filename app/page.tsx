import Link from "next/link";
import { AsciiPortrait } from "@/components/ui/ascii-portrait";
import { EntryRow, SectionHeading } from "@/components/entry-row";
import { getAllProjects, getAllPosts, getAllTravel } from "@/lib/content";

const LINKS = [
  { label: "github", href: "https://github.com/johntharian" },
  { label: "linkedin", href: "https://linkedin.com/in/johntharian" },
  { label: "email", href: "mailto:johntharian@gmail.com" },
];

export default function Home() {
  const projects = getAllProjects().slice(0, 3);
  const posts = getAllPosts().slice(0, 3);
  const travel = getAllTravel().slice(0, 3);

  return (
    <>
      {/* ── hero ─────────────────────────────────────────────────────── */}
      <section className="relative flex min-h-[calc(100svh-3.5rem)] items-center overflow-hidden border-b border-rule">
        {/*
          Below lg the portrait sits behind the text as a dim texture. At lg it
          takes the left half and the text sits opposite it.
        */}
        <div className="pointer-events-none absolute inset-0 opacity-25 lg:right-[46%] lg:opacity-100">
          <AsciiPortrait src="/portrait.jpg" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-background lg:from-transparent lg:via-background/70" />

        <div className="relative mx-auto w-full max-w-5xl px-5 sm:px-8">
          <div className="lg:ml-[54%] lg:max-w-md">
            <div className="mb-5 flex items-center gap-3 text-dim">
              <span className="h-px w-8 bg-current" />
              <span className="text-[0.625rem] tracking-[0.3em]">
                EST. KERALA
              </span>
            </div>

            <h1 className="text-3xl font-bold leading-[1.15] tracking-tight sm:text-5xl">
              JOHN
              <br />
              THARIAN
            </h1>

            <p className="mt-5 text-xs tracking-[0.18em] text-dim">
              software engineer · security · ml
            </p>

            <p className="measure mt-6 text-sm leading-relaxed text-foreground/70">
              I build security software that has to behave identically on three
              operating systems, and machine learning that has to run somewhere
              smaller than a GPU. Currently at Kitecyber.
            </p>

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-xs">
              {LINKS.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer" : undefined}
                  className="bracket border border-rule px-3 py-1.5 text-dim transition-colors hover:border-brand hover:text-brand"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div
          aria-hidden
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[0.625rem] tracking-[0.3em] text-dim/60"
        >
          ↓ SCROLL
        </div>
      </section>

      {/* ── selected work ────────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-5 pt-20 sm:px-8">
        <SectionHeading label="SELECTED WORK" count={projects.length} />
        <ul className="border-t border-rule">
          {projects.map((p, i) => (
            <EntryRow
              key={p.slug}
              entry={p}
              href={`/work/${p.slug}`}
              index={i}
            />
          ))}
        </ul>
        <Link
          href="/work"
          className="mt-5 inline-block text-xs text-dim transition-colors hover:text-brand"
        >
          all work →
        </Link>
      </section>

      {/* ── recent writing ───────────────────────────────────────────── */}
      {posts.length > 0 && (
        <section className="mx-auto max-w-5xl px-5 pt-20 sm:px-8">
          <SectionHeading label="RECENT" count={posts.length} />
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
          <Link
            href="/writing"
            className="mt-5 inline-block text-xs text-dim transition-colors hover:text-brand"
          >
            all writing →
          </Link>
        </section>
      )}

      {/* ── travel ───────────────────────────────────────────────────── */}
      {travel.length > 0 && (
        <section className="mx-auto max-w-5xl px-5 pt-20 sm:px-8">
          <SectionHeading label="ELSEWHERE" count={travel.length} />
          <ul className="border-t border-rule">
            {travel.map((t, i) => (
              <EntryRow
                key={t.slug}
                entry={t}
                href={`/travel/${t.slug}`}
                index={i}
                meta={t.country ?? t.year}
              />
            ))}
          </ul>
          <Link
            href="/travel"
            className="mt-5 inline-block text-xs text-dim transition-colors hover:text-brand"
          >
            all travel →
          </Link>
        </section>
      )}
    </>
  );
}
