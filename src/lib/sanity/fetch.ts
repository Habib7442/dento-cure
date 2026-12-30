import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { client } from "./client";

/**
 * Cached Sanity fetch. Each query is tagged with the document types it reads,
 * and /api/revalidate clears those tags when the clinic publishes a change in the Studio.
 */
async function cachedFetch<T>(query: string, tags: string[]): Promise<T> {
  "use cache";
  cacheLife("max");
  for (const tag of tags) cacheTag(tag);
  // no-store: skip Next's separate fetch data cache. It has no tags (so the webhook couldn't clear it)
  // and survives rebuilds, which served old content after a redeploy. This "use cache" entry is the only cache.
  return client.fetch<T>(query, {}, { cache: "no-store" });
}

/**
 * Safe fetch for a section: if Sanity can't be reached, the error is logged and
 * `null` is returned, so that one section is left out instead of the whole page failing.
 * With `required`, the error is rethrown instead: the render fails and Next keeps serving the
 * last good page, so a brief outage can't replace the site with an empty one.
 */
export async function sanityFetch<T>({ query, tags, required = false }: { query: string; tags: string[]; required?: boolean }): Promise<T | null> {
  try {
    return await cachedFetch<T>(query, tags);
  } catch (error) {
    console.error(`[sanity] Could not load "${tags.join(", ")}":`, error);
    if (required) throw error;
    return null;
  }
}
