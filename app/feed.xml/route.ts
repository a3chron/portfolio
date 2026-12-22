import { feedResponse } from "@/lib/feed";

export const GET = () =>
  feedResponse("application/rss+xml", (feed) => feed.rss2());
