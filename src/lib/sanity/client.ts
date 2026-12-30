import "server-only";
import { createClient } from "next-sanity";
import { apiVersion, sanityProject } from "../../../sanity/env";

/**
 * Sanity client for the website. SERVER-SIDE ONLY: the read token never reaches the browser.
 * Caching is handled by Next.js ("use cache" + cache tags in ./fetch.ts), so the CDN is off.
 */
export const client = createClient({
  ...sanityProject(),
  apiVersion,
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_API_READ_TOKEN,
});
