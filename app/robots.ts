import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Every page may be crawled. Search and AI answer engines get a group each, so a later blanket rule for one of
// them can't quietly drop Numen from what ChatGPT, Claude, Perplexity or Gemini recommend.
const ANSWER_ENGINES = [
  "OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot", "Claude-User", "ClaudeBot", "PerplexityBot",
  "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot", "DuckAssistBot", "Amzn-SearchBot",
  "MistralAI-User",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: ["*", ...ANSWER_ENGINES].map((userAgent) => ({ userAgent, allow: "/" })),
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
