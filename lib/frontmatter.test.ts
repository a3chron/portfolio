import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import {
  type Article,
  type Project,
  parseAll,
  parseArticle,
  parseProject,
} from "./frontmatter";
import { readingTime } from "./reading-time";

const article = (extra = "") =>
  `---\ntitle: Hi\ndescription: Text\ntopic: AI\n${extra}\n---\n\n# Body\n`;

describe("frontmatter", () => {
  test("reads fields, body, slug and format", () => {
    const parsed = parseArticle(
      "/content/articles/my-post.md",
      article("published: true"),
    );
    expect(parsed).toMatchObject({
      slug: "my-post",
      title: "Hi",
      topic: "AI",
      published: true,
      body: { raw: "\n# Body\n", format: "md" },
    });
    expect(parseArticle("a.mdx", article()).body.format).toBe("mdx");
  });

  test("dates are midnight UTC, quoted or not, padded or not", () => {
    for (const date of ['"2026-01-9"', "2026-01-09"]) {
      expect(parseArticle("a.md", article(`date: ${date}`)).date).toBe(
        "2026-01-09T00:00:00.000Z",
      );
    }
  });

  test("a file is a draft until published", () => {
    expect(parseArticle("a.md", article()).published).toBe(false);
  });

  test("mistakes name the file", () => {
    expect(() => parseArticle("a.md", "# no frontmatter")).toThrow("a.md");
    expect(() => parseArticle("a.md", article("date: 2026-02-31"))).toThrow(
      'a.md: invalid date "2026-02-31"',
    );
    expect(() => parseArticle("a.md", article("published: yess"))).toThrow(
      '"published" has to be true or false',
    );
    expect(() => parseProject("p.md", "---\ntitle: Hi\n---\n")).toThrow(
      '"description" is missing',
    );
  });

  test("foo.md and foo.mdx cannot coexist", () => {
    const files = { "/c/foo.md": article(), "/c/foo.mdx": article() };
    expect(() => parseAll(files, parseArticle)).toThrow("foo");
  });
});

test("everything in content/ parses", async () => {
  for (const [folder, parse] of [
    ["articles", parseArticle],
    ["projects", parseProject],
  ] as const) {
    const files: Record<string, string> = {};
    for await (const path of new Glob(`content/${folder}/*.{md,mdx}`).scan()) {
      files[path] = await Bun.file(path).text();
    }
    expect(parseAll<Article | Project>(files, parse)).not.toBeEmpty();
  }
});

test("reading time rounds up", () => {
  expect(readingTime("one two")).toBe("1 min read");
  expect(readingTime("word ".repeat(201))).toBe("2 min read");
});
