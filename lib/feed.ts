import { Feed } from "feed";
import { allArticles } from "@/lib/content";
import { FEED_CONFIG, getArticleUrl } from "./feed-config";
import { markdownToHtml } from "./markdown-to-html";

/** The 20 newest published articles, shared by the RSS, Atom and JSON routes. */
async function buildFeed(): Promise<Feed> {
  const feed = new Feed(FEED_CONFIG);

  const articles = allArticles
    .filter((article) => article.published)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""))
    .slice(0, 20);

  for (const article of articles) {
    const url = getArticleUrl(article.slug);
    const html = await markdownToHtml(article.body.raw);

    feed.addItem({
      title: article.title,
      id: url,
      link: url,
      description: article.description,
      // Feed readers need absolute image URLs.
      content: html.replace(/src="\/([^"]+)"/g, `src="${FEED_CONFIG.link}$1"`),
      author: [FEED_CONFIG.author],
      contributor: [],
      date: article.date ? new Date(article.date) : new Date(),
      category: [{ name: article.topic, term: article.topic }],
    });
  }
  return feed;
}

export async function feedResponse(
  contentType: string,
  serialize: (feed: Feed) => string,
): Promise<Response> {
  try {
    return new Response(serialize(await buildFeed()), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "s-maxage=1800, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error(`Generating the ${contentType} feed failed:`, error);
    return new Response("Feed generation failed", { status: 500 });
  }
}
