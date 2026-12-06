import { defineCloudflareConfig } from "@opennextjs/cloudflare"
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache"
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue"
import doShardedTagCache from "@opennextjs/cloudflare/overrides/tag-cache/do-sharded-tag-cache"

/*
  Cloudflare cache setup. Pages are cached in R2 and served from there until a
  dashboard save expires the "cms" tag (see lib/cms.ts and app/dashboard/actions.ts).
  Bindings are declared in wrangler.jsonc.
*/
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  // A small site writes very few tags; one shard is plenty.
  tagCache: doShardedTagCache({ baseShardSize: 1 }),
  queue: doQueue,
})
