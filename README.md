# johntharian.com

Personal site — projects, writing, and an ASCII portrait that redraws itself
30 times a second.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · shadcn/ui · MDX

## Running it

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # all routes prerender to static HTML
pnpm lint
pnpm exec tsc --noEmit
```

## Adding content

Three collections, one route each:

| Directory           | Route      |
| ------------------- | ---------- |
| `content/projects/` | `/work`    |
| `content/posts/`    | `/writing` |
| `content/travel/`   | `/travel`  |

Drop in an `.mdx` file; the filename becomes the slug. Frontmatter:

```yaml
---
title: "Post title"
date: "2026-01-15"
description: "One sentence, shown in listings and as the page subtitle."
tags: ["go", "webrtc"] # optional
repo: "https://..." # optional, projects
demo: "https://..." # optional, projects
location: "Spiti Valley, HP" # optional, travel
country: "IN" # optional, travel — right-hand column in listings
cover: "/travel/spiti/cover.jpg" # optional, travel
draft: true # optional — visible in dev, hidden in prod
---
```

No build step, no CMS. `lib/content.ts` reads the filesystem at build time.
Files starting with `_` are never routed.

## Images

Photographs are supported in travel posts via three components, available in
any MDX file without an import:

```mdx
<Figure src="/travel/spiti/road.jpg" caption="The last fuel stop." />
<Figure src="/travel/spiti/valley.jpg" caption="Losar, 4080m." wide />

<Gallery caption="Kaza, over three days." columns={3}>
  <Shot src="/travel/spiti/a.jpg" alt="Prayer flags" />
  <Shot src="/travel/spiti/b.jpg" alt="A monastery wall" />
</Gallery>
```

Images live in `public/travel/<trip>/` and are referenced from the site root.
They render grayscale and come into colour on hover.

`content/travel/template.mdx` is a live reference for all of this — it's
`draft: true`, so it renders at `/travel/template` in dev and never ships.
Its placeholder images come from `node scripts/make-placeholders.mjs`; delete
`public/travel/example/` once you have real photographs.

> **MDX constraint:** array- and object-valued props are dropped by this
> pipeline (they arrive `undefined`). Keep MDX component props to strings,
> numbers and children. See the note at the top of `components/figure.tsx`.

## Layout

```
app/                    routes
components/
  ui/                   shadcn primitives + ascii-portrait.tsx
  *.tsx                 site components (nav, footer, entry-row, article, figure)
lib/content.ts          MDX reader
content/                the actual writing
scripts/                one-off utilities
```

## The hero

`components/ui/ascii-portrait.tsx` renders `public/portrait.jpg` as a live glyph
field on a canvas. Zero runtime dependencies.

Two functions at the top of that file control the entire look —
`luminanceToGlyph` (the character ramp) and `cursorDisplacement` (how the
pointer deforms the field). Both are marked `TODO(john)` with the trade-offs
written out. Everything below them is plumbing.

It degrades in two directions: a procedural noise field if the image fails to
load, and a single static frame under `prefers-reduced-motion`.
