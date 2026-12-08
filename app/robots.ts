import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

const PRIVATE = ["/dashboard", "/sign-in", "/api/"]

/*
  AI search and answer engines, welcomed by name. A crawler that finds a group
  naming it ignores the "*" group, so the same private paths are repeated.
  Being cited by ChatGPT, Claude, Perplexity, Gemini and others is how a
  heritage archive is found today; see also /llms.txt.
*/
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "DuckAssistBot",
  "Meta-ExternalAgent",
  "MistralAI-User",
  "CCBot",
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
