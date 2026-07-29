import Image from "next/image";
import { cn } from "@/lib/utils";

/*
 * Image primitives for travel writing.
 *
 * Photographs are the one place this site relaxes its no-images rule, so they
 * get a deliberate treatment: desaturated at rest, full colour on hover, always
 * inside a hairline frame. The photo stays subordinate to the type until you
 * actually look at it.
 *
 * All are available inside MDX without an import — see `components/mdx.tsx`.
 *
 * ── A constraint worth knowing ─────────────────────────────────────────────
 * Array- and object-valued props do NOT survive this MDX pipeline: they arrive
 * `undefined` in the component while sibling string props come through fine.
 * (Verified independent of remark-gfm and rehype-pretty-code; scalar
 * expression props such as `columns={3}` are unaffected.) That is why
 * `Gallery` composes `<Shot>` children rather than taking `images={[...]}` —
 * which is more idiomatic MDX anyway. Keep new MDX component props to strings,
 * numbers and children.
 * ──────────────────────────────────────────────────────────────────────────
 */

type FigureProps = {
  src: string;
  alt?: string;
  caption?: string;
  /** Break out of the prose measure to the full content width. */
  wide?: boolean;
  /** Intrinsic dimensions. Defaults suit a 3:2 frame from a phone camera. */
  width?: number;
  height?: number;
  priority?: boolean;
};

export function Figure({
  src,
  alt,
  caption,
  wide = false,
  width = 1600,
  height = 1067,
  priority = false,
}: FigureProps) {
  return (
    <figure
      className={cn(
        // Negative margins pull the frame past the 68ch measure without
        // needing the parent to know anything about it.
        wide && "lg:-mx-24 xl:-mx-40",
      )}
    >
      <div className="group relative overflow-hidden border border-rule bg-[#0d0d0d]">
        <Image
          src={src}
          alt={alt ?? caption ?? ""}
          width={width}
          height={height}
          priority={priority}
          sizes={
            wide
              ? "(max-width: 1024px) 100vw, 900px"
              : "(max-width: 768px) 100vw, 680px"
          }
          className="h-auto w-full grayscale transition-[filter] duration-700 ease-out group-hover:grayscale-0"
        />
      </div>
      {caption && <Caption>{caption}</Caption>}
    </figure>
  );
}

/**
 * One photograph inside a `<Gallery>`. Fills its grid cell.
 */
export function Shot({
  src,
  alt,
  aspect = "4/5",
}: {
  src: string;
  alt?: string;
  /** Any CSS aspect ratio, e.g. "3/2" for a landscape run. */
  aspect?: string;
}) {
  return (
    <div
      className="group relative overflow-hidden border border-rule bg-[#0d0d0d]"
      style={{ aspectRatio: aspect }}
    >
      <Image
        src={src}
        alt={alt ?? ""}
        fill
        sizes="(max-width: 640px) 100vw, 450px"
        className="object-cover grayscale transition-[filter] duration-700 ease-out group-hover:grayscale-0"
      />
    </div>
  );
}

/**
 * A run of photographs that belong together. Wraps `<Shot>` children in a grid
 * — two across by default, `columns={3}` for a tighter set. One caption covers
 * the whole run.
 */
export function Gallery({
  children,
  caption,
  columns = 2,
}: {
  children?: React.ReactNode;
  caption?: string;
  columns?: 2 | 3;
}) {
  return (
    <figure className="lg:-mx-24 xl:-mx-40">
      <div
        className={cn(
          "grid gap-2 sm:gap-3",
          columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        {children}
      </div>
      {caption && <Caption>{caption}</Caption>}
    </figure>
  );
}

function Caption({ children }: { children: React.ReactNode }) {
  return (
    <figcaption className="flex items-baseline gap-3 text-[0.6875rem] leading-relaxed text-dim">
      <span aria-hidden className="shrink-0 tracking-[0.3em]">
        ▸
      </span>
      <span>{children}</span>
    </figcaption>
  );
}
