import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";

/*
 * Filesystem-backed content. Adding a post is adding a file — no CMS, no
 * database, no build step beyond `next build`. Every function here runs on the
 * server only; importing this from a client component will fail loudly.
 */

const CONTENT_DIR = path.join(process.cwd(), "content");

export type Frontmatter = {
  title: string;
  date: string;
  description: string;
  tags?: string[];
  draft?: boolean;
  /** projects */
  repo?: string;
  demo?: string;
  /** travel */
  location?: string;
  /** ISO-3166 alpha-2, shown as the right-hand column in travel listings */
  country?: string;
  cover?: string;
};

export type Entry = Frontmatter & {
  slug: string;
  year: string;
  readingMinutes: number;
};

export type Doc = {
  meta: Entry;
  body: string;
};

type Collection = "projects" | "posts" | "travel";

function dirFor(collection: Collection) {
  return path.join(CONTENT_DIR, collection);
}

function readAll(collection: Collection): Doc[] {
  const dir = dirFor(collection);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    // `_`-prefixed files are templates and scratch, never routes.
    .filter((f) => f.endsWith(".mdx") && !f.startsWith("_"))
    .map((file) => {
      const slug = file.replace(/\.mdx$/, "");
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const { data, content } = matter(raw);
      const fm = data as Frontmatter;

      return {
        meta: {
          ...fm,
          slug,
          year: String(fm.date).slice(0, 4),
          readingMinutes: Math.max(1, Math.round(readingTime(content).minutes)),
        },
        body: content,
      };
    })
    .filter((doc) => process.env.NODE_ENV === "development" || !doc.meta.draft)
    .sort((a, b) => (a.meta.date < b.meta.date ? 1 : -1));
}

function readOne(collection: Collection, slug: string): Doc | null {
  const file = path.join(dirFor(collection), `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  return readAll(collection).find((d) => d.meta.slug === slug) ?? null;
}

export const getAllProjects = (): Entry[] =>
  readAll("projects").map((d) => d.meta);
export const getProject = (slug: string) => readOne("projects", slug);

export const getAllPosts = (): Entry[] => readAll("posts").map((d) => d.meta);
export const getPost = (slug: string) => readOne("posts", slug);

export const getAllTravel = (): Entry[] => readAll("travel").map((d) => d.meta);
export const getTravel = (slug: string) => readOne("travel", slug);

export function getAbout(): Doc | null {
  const file = path.join(CONTENT_DIR, "about.mdx");
  if (!fs.existsSync(file)) return null;
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const fm = data as Frontmatter;
  return {
    meta: {
      ...fm,
      slug: "about",
      year: String(fm.date ?? "").slice(0, 4),
      readingMinutes: Math.max(1, Math.round(readingTime(content).minutes)),
    },
    body: content,
  };
}

/** Previous/next within a collection, for the footer of a detail page. */
export function getNeighbours(collection: Collection, slug: string) {
  const all = readAll(collection).map((d) => d.meta);
  const i = all.findIndex((e) => e.slug === slug);
  return {
    newer: i > 0 ? all[i - 1] : null,
    older: i >= 0 && i < all.length - 1 ? all[i + 1] : null,
  };
}

export function formatDate(date: string): string {
  return new Date(date)
    .toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    .toUpperCase();
}
