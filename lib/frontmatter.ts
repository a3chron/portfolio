import { parse } from "yaml";

// Parsing and checking of the files in content/. Every error names the file,
// so a typo in the frontmatter fails the build with a useful message.

interface Document {
  slug: string;
  title: string;
  description: string;
  /** ISO timestamp at midnight UTC. */
  date?: string;
  published: boolean;
  body: { raw: string; format: "md" | "mdx" };
}

export interface Article extends Document {
  topic: string;
}

export interface Project extends Document {
  archived?: string;
  image?: string;
  url?: string;
  repo?: string;
  gist?: string;
  appLogo?: string;
  active: boolean;
}

const FRONTMATTER = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[^\S\n]*(?:\r?\n|$)/;

/** "2026-01-09" (or "2026-1-9") -> "2026-01-09T00:00:00.000Z". */
function parseDate(value: string, file: string): string {
  const match = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (match) {
    const [year, month, day] = match.slice(1).map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    // Date.UTC rolls 2026-02-31 over into March instead of rejecting it.
    if (date.getUTCMonth() === month - 1 && date.getUTCDate() === day) {
      return date.toISOString();
    }
  }
  throw new Error(`${file}: invalid date "${value}", expected YYYY-MM-DD`);
}

/** Splits a file and returns typed readers for its frontmatter fields. */
function read(file: string, source: string) {
  const match = source.match(FRONTMATTER);
  if (!match) throw new Error(`${file}: no frontmatter found`);

  const data: unknown = parse(match[1]);
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new Error(`${file}: frontmatter has to be a list of "key: value"`);
  }
  const fields = data as Record<string, unknown>;

  const optional = (key: string): string | undefined => {
    const value = fields[key] ?? undefined;
    if (value === undefined || typeof value === "string") return value;
    // `title: 2048` or `archived: 2024`, written without quotes.
    if (typeof value === "number") return String(value);
    throw new Error(`${file}: "${key}" has to be text`);
  };
  const required = (key: string): string => {
    const value = optional(key);
    if (!value) throw new Error(`${file}: "${key}" is missing`);
    return value;
  };
  const flag = (key: string): boolean => {
    const value = fields[key] ?? false;
    if (typeof value === "boolean") return value;
    throw new Error(`${file}: "${key}" has to be true or false`);
  };

  const date = optional("date");
  const document: Document = {
    slug: (file.split("/").pop() ?? file).replace(/\.mdx?$/, ""),
    title: required("title"),
    description: required("description"),
    date: date ? parseDate(date, file) : undefined,
    published: flag("published"),
    body: {
      raw: source.slice(match[0].length),
      format: file.endsWith(".mdx") ? "mdx" : "md",
    },
  };
  return { document, optional, required, flag };
}

export function parseArticle(file: string, source: string): Article {
  const { document, required } = read(file, source);
  return { ...document, topic: required("topic") };
}

export function parseProject(file: string, source: string): Project {
  const { document, optional, flag } = read(file, source);
  return {
    ...document,
    archived: optional("archived"),
    image: optional("image"),
    url: optional("url"),
    repo: optional("repo"),
    gist: optional("gist"),
    appLogo: optional("appLogo"),
    active: flag("active"),
  };
}

/** Parses all files of one folder; two files must not share a slug. */
export function parseAll<T extends Document>(
  files: Record<string, string>,
  parseFile: (file: string, source: string) => T,
): T[] {
  const bySlug = new Map<string, T>();
  for (const [file, source] of Object.entries(files)) {
    const document = parseFile(file, source);
    if (bySlug.has(document.slug)) {
      throw new Error(`${file}: there already is a "${document.slug}"`);
    }
    bySlug.set(document.slug, document);
  }
  return [...bySlug.values()];
}
