import { parseAll, parseArticle, parseProject } from "./frontmatter";

export type { Article, Project } from "./frontmatter";

// All content, bundled as text at build time (see the turbopack rule in
// next.config.ts), so nothing is read from disk at runtime and edits show up
// live in `bun dev`. The file name is the slug; drafts are included, so filter
// on `published` for listings.

export const allArticles = parseAll(
  import.meta.glob<string>("/content/articles/*.{md,mdx}", {
    import: "default",
    eager: true,
  }),
  parseArticle,
);

export const allProjects = parseAll(
  import.meta.glob<string>("/content/projects/*.{md,mdx}", {
    import: "default",
    eager: true,
  }),
  parseProject,
);
