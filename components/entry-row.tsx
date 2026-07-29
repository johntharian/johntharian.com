import Link from "next/link";
import type { Entry } from "@/lib/content";

/**
 * The site's one list primitive: a numbered monospace row.
 *
 *   01   LoRi                        iot · lora           2020  →
 *
 * Used for projects and posts alike. No cards, no thumbnails — the whole
 * design leans on hairline rules and alignment instead.
 */
export function EntryRow({
  entry,
  href,
  index,
  meta,
}: {
  entry: Entry;
  href: string;
  index: number;
  /** Right-hand column: usually the year, or a reading estimate for posts. */
  meta?: string;
}) {
  return (
    <li className="border-b border-rule">
      <Link
        href={href}
        className="group grid grid-cols-[2rem_1fr_auto] items-baseline gap-x-4 py-5 transition-colors hover:bg-foreground/[0.03] sm:grid-cols-[2.5rem_1fr_auto] sm:gap-x-6"
      >
        <span className="text-xs text-dim tabular-nums transition-colors group-hover:text-brand">
          {String(index + 1).padStart(2, "0")}
        </span>

        <span className="min-w-0">
          <span className="block text-[0.9375rem] transition-colors group-hover:text-brand sm:text-base">
            {entry.title}
          </span>
          <span className="mt-1.5 block text-xs leading-relaxed text-dim">
            {entry.description}
          </span>
          {entry.tags && entry.tags.length > 0 && (
            <span className="mt-2 block text-[0.6875rem] text-dim/70">
              {entry.tags.slice(0, 5).join(" · ")}
            </span>
          )}
        </span>

        <span className="flex items-baseline gap-3 text-xs text-dim tabular-nums">
          {meta ?? entry.year}
          <span
            aria-hidden
            className="inline-block transition-transform duration-200 group-hover:translate-x-1 group-hover:text-brand"
          >
            →
          </span>
        </span>
      </Link>
    </li>
  );
}

/** Section heading: a label, a rule that eats the remaining width, a count. */
export function SectionHeading({
  label,
  count,
}: {
  label: string;
  count?: number;
}) {
  return (
    <div className="mb-2 flex items-center gap-4">
      <h2 className="shrink-0 text-[0.6875rem] tracking-[0.28em] text-dim">
        {label}
      </h2>
      <div className="h-px flex-1 bg-rule" />
      {count !== undefined && (
        <span className="shrink-0 text-[0.6875rem] text-dim tabular-nums">
          {String(count).padStart(2, "0")}
        </span>
      )}
    </div>
  );
}
