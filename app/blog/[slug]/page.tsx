import { notFound } from "next/navigation";
import { Mdx } from "@/components/mdx";
import { allArticles } from "@/lib/content";
import "@/style/mdx.css";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import FullScreenSwitch from "@/components/fullscreen-switch";
import ThumbsUpDown from "@/components/thumbs-up-down";

// Content only changes with a deploy; this keeps `new Date()` in it current.
export const revalidate = 86400;

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = allArticles.find((article) => article.slug === slug);

  if (!article) {
    return {};
  }

  return {
    title: article.title,
    description: article.description,
    keywords: [...article.topic.split(" "), "blog", "article"],
    authors: [{ name: "Kurt Schambach" }],
    // Unpublished articles are still reachable by URL but stay out of search.
    ...(!article.published && { robots: { index: false, follow: true } }),
    openGraph: {
      title: article.title,
      description: article.description,
      type: "article",
      url: "./",
      publishedTime: article.date,
      authors: ["Kurt Schambach"],
      section: article.topic,
      // og:image comes from ./opengraph-image.tsx, generated per article.
    },
  };
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return allArticles
    .filter((p) => p.published)
    .map((p) => ({
      slug: p.slug,
    }));
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = allArticles.find((article) => article.slug === slug);

  if (!article) {
    notFound();
  }

  const url = `https://a3chron.dev/blog/${article.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    url,
    mainEntityOfPage: url,
    image: `${url}/opengraph-image`,
    datePublished: article.date,
    articleSection: article.topic,
    inLanguage: "en",
    author: {
      "@type": "Person",
      name: "Kurt Schambach",
      alternateName: "a3chron",
      url: "https://a3chron.dev",
    },
  };

  return (
    <div className="w-full h-[calc(100dvh-6rem)] bg-bg flex flex-col">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD structured data from our own MDX frontmatter
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="sticky top-0 z-10 w-full h-16 flex flex-row items-center justify-start gap-4 md:gap-8 bg-crust text-text text-xl font-bold px-8">
        <Link
          href="/blog"
          className="flex flex-row gap-2 items-center justify-center text-text hover:text-hover duration-500"
        >
          <ArrowLeft />
          Blog
        </Link>
        <span className="hidden sm:block cursor-default text-text">
          {article.title}
        </span>
      </div>
      <div className="h-full w-full overflow-y-scroll p-4 bg-mantle relative">
        <div className="group w-[85dvw] max-w-5xl ml-auto md:mx-auto h-full">
          <div className="lg:absolute top-16 right-6 sm:pl-4">
            <FullScreenSwitch />
          </div>
          <article
            className={
              "sm:px-4 py-12 mx-auto text-text text-lg font-bold bg-inherit prose sm:prose-quoteless"
            }
          >
            {!article.published && (
              <div className="bg-warning/10 border-2 border-warning text-warning w-full h-fit p-6 flex flex-col items-center justify-center rounded-lg text-center mb-12">
                <h3 className="text-warning mt-0">
                  This article is not yet published
                </h3>
                <span className="text-sm">
                  It may be incomplete, contain an inhumane amount of spelling
                  mistakes, and pottentially wrong information. Use at own risk.
                </span>
              </div>
            )}
            <Mdx body={article.body} page="blog" />
          </article>
          <div className="h-24 w-full bg-transparent flex flex-col items-center justify-center">
            <ThumbsUpDown articleSlug={article.slug} />
          </div>
        </div>
      </div>
    </div>
  );
}
