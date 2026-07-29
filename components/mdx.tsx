import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypePrettyCode, {
  type Options as PrettyCodeOptions,
} from "rehype-pretty-code";
import { Figure, Gallery, Shot } from "@/components/figure";

const prettyCodeOptions: PrettyCodeOptions = {
  theme: "vesper",
  keepBackground: false,
  defaultLang: "text",
};

/**
 * Available inside every MDX file without an import. Keep this list short —
 * each entry is a piece of API surface that content has to keep working.
 */
const components = { Figure, Gallery, Shot };

/**
 * Renders MDX in a Server Component. Compilation happens at build time for all
 * statically-generated routes, so none of this ships to the browser.
 */
export function Mdx({ source }: { source: string }) {
  return (
    <div className="prose measure">
      <MDXRemote
        source={source}
        components={components}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm],
            rehypePlugins: [[rehypePrettyCode, prettyCodeOptions]],
          },
        }}
      />
    </div>
  );
}
