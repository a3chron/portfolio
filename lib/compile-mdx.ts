import { evaluate } from "@mdx-js/mdx";
import type { Root } from "hast";
import type { MDXContent } from "mdx/types";
import * as runtime from "react/jsx-runtime";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode, {
  type Options as PrettyCodeOptions,
} from "rehype-pretty-code";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import roast from "@/themes/roast.json";
import type { Article, Project } from "./frontmatter";

const prettyCode: PrettyCodeOptions = {
  theme: roast as unknown as PrettyCodeOptions["theme"],
  // Fenced blocks without a language still go through the highlighter, so
  // every block gets the same figure styling.
  defaultLang: { block: "plaintext" },
  onVisitLine(node) {
    // Prevent lines from collapsing in `display: grid` mode, and allow empty
    // lines to be copy/pasted
    if (node.children.length === 0) {
      node.children = [{ type: "text", value: " " }];
    }
  },
  onVisitHighlightedLine(node) {
    node.properties.className = [
      ...(node.properties.className ?? []),
      "line--highlighted",
    ];
  },
  onVisitHighlightedChars(node) {
    node.properties.className = ["word--highlighted"];
  },
};

/**
 * rehype-raw rebuilds the tree and drops what follows a fence's language
 * (`title="…" {1}`). As an attribute it survives, and rehype-pretty-code reads
 * it from there too.
 */
function rehypeKeepCodeMeta() {
  return (tree: Root) =>
    visit(tree, "element", (node) => {
      const meta = node.data && "meta" in node.data ? node.data.meta : null;
      if (node.tagName === "code" && meta) {
        node.properties.metastring = String(meta);
      }
    });
}

/** Compiles the body of a content file into a component. */
export async function compileMdx({
  raw,
  format,
}: (Article | Project)["body"]): Promise<MDXContent> {
  const { default: Content } = await evaluate(raw, {
    ...runtime,
    format,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      // In .md files inline HTML is plain text until parsed; in .mdx it's JSX.
      ...(format === "md" ? [rehypeKeepCodeMeta, rehypeRaw] : []),
      rehypeSlug,
      [rehypePrettyCode, prettyCode],
      [
        rehypeAutolinkHeadings,
        {
          properties: {
            className: ["subheading-anchor"],
            ariaLabel: "Link to section",
          },
          headingProperties: { className: ["subheading"] },
          content: { type: "text", value: "#" },
          behavior: "prepend",
        },
      ],
    ],
  });
  return Content;
}
