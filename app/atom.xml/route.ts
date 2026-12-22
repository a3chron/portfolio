import { feedResponse } from "@/lib/feed";

export const GET = () =>
  feedResponse("application/atom+xml", (feed) => feed.atom1());
