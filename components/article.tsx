import Link from "next/link";
import { Mdx } from "@/components/mdx";
import { Figure } from "@/components/figure";
import { formatDate, type Entry } from "@/lib/content";

/**
 * Shared detail-page shell for both projects and posts. The only difference
 * between the two is the external-link row, which posts don't have.
 */
export function Article({
  meta,
  body,
  basePath,
  neighbours,
}: {
  meta: Entry;
  body: string;
  basePath: string;
  neighbours: { newer: Entry | null; older: Entry | null };
}) {
  const links = [
    meta.repo && { label: "source", href: meta.repo },
    meta.demo && { label: "demo", href: meta.demo },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <article className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
      <Link
        href={basePath}
        className="text-xs text-dim transition-colors hover:text-brand"
      >
        ← back
      </Link>

      <header className="mt-8 border-b border-rule pb-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.6875rem] tracking-widest text-dim">
          <time dateTime={meta.date}>{formatDate(meta.date)}</time>
          <span aria-hidden>·</span>
          <span>{meta.readingMinutes} MIN READ</span>
          {meta.location && (
            <>
              <span aria-hidden>·</span>
              <span className="uppercase">{meta.location}</span>
            </>
          )}
        </div>

        <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
          {meta.title}
        </h1>

        <p className="measure mt-4 text-sm leading-relaxed text-dim">
          {meta.description}
        </p>

        {meta.tags && meta.tags.length > 0 && (
          <p className="mt-5 text-[0.6875rem] text-dim/70">
            {meta.tags.join(" · ")}
          </p>
        )}

        {links.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3 text-xs">
            {links.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="bracket border border-rule px-3 py-1.5 text-dim transition-colors hover:border-brand hover:text-brand"
              >
                [ {label} ]
              </a>
            ))}
          </div>
        )}
      </header>

      {meta.cover && (
        <div className="mt-10">
          <Figure src={meta.cover} alt={meta.title} priority />
        </div>
      )}

      <div className="mt-10">
        <Mdx source={body} />
      </div>

      {(neighbours.newer || neighbours.older) && (
        <nav className="mt-20 grid gap-6 border-t border-rule pt-8 text-xs sm:grid-cols-2">
          <div>
            {neighbours.older && (
              <Link
                href={`${basePath}/${neighbours.older.slug}`}
                className="group block"
              >
                <span className="block text-[0.625rem] tracking-[0.3em] text-dim">
                  ← OLDER
                </span>
                <span className="mt-2 block text-dim transition-colors group-hover:text-brand">
                  {neighbours.older.title}
                </span>
              </Link>
            )}
          </div>
          <div className="sm:text-right">
            {neighbours.newer && (
              <Link
                href={`${basePath}/${neighbours.newer.slug}`}
                className="group block"
              >
                <span className="block text-[0.625rem] tracking-[0.3em] text-dim">
                  NEWER →
                </span>
                <span className="mt-2 block text-dim transition-colors group-hover:text-brand">
                  {neighbours.newer.title}
                </span>
              </Link>
            )}
          </div>
        </nav>
      )}
    </article>
  );
}
