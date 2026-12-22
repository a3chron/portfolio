<div align="center">
    <a href="https://a3chron.dev/"><h1 align="center">a3chron.dev</h1></a>

My portfolio website, built with [Next.js](https://nextjs.org/) and [Tailwind CSS](https://tailwindcss.com/), deployed to [Vercel](https://vercel.com/).

I will (maybe) refactor this some day, don't have the time now, so don't expect the code to be good (it's working)

</div>

<br/>

## Running Locally

Install dependencies and run the development server:

```bash
nix develop   # bun, node and biome; or install them yourself
bun install
bun dev
```

Likes on articles need Supabase: copy `.env.example` to `.env.local` and fill it in. Everything else works without it.

| Command         | What it does                                      |
| --------------- | ------------------------------------------------- |
| `bun dev`       | Development server, content edits reload live     |
| `bun run build` | Production build                                  |
| `bun run check` | Lint, type check and tests                        |
| `bun run format`| Format and fix lint findings                      |

bun is the package manager, script and test runner; Next.js itself runs on Node, as it does on Vercel.

## Writing

Add a `.md` or `.mdx` file to `content/articles` or `content/projects`. The file name becomes the URL.

```md
---
title: My article
description: Shown in lists, search results and feeds
topic: AI # articles only
date: 2026-01-31
published: true # without it, it's a draft: reachable by URL, listed nowhere
---

Text, with GitHub-flavoured markdown and `> [!NOTE]` callouts.
```

Projects can also have `repo`, `gist`, `url`, `image`, `appLogo`, `active` and `archived`. Mistakes in the frontmatter fail the build and name the file.

Use `.mdx` for JSX (`<div className="…">`), `.md` for plain markdown and HTML.

## Cloning / Forking

Please remove all of my personal information (projects, images, articles, etc.) before deploying your own version of this site.

<p align="center"><a href="https://github.com/a3chron/portfolio/blob/main/LICENSE"><img alt="GitHub License" src="https://img.shields.io/github/license/a3chron/portfolio?style=for-the-badge&labelColor=363a4f&color=b7bdf8">
</a></p>

