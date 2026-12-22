import { feedResponse } from "@/lib/feed";

export const GET = () =>
  feedResponse("application/json", (feed) => feed.json1());
