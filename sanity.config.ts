/**
 * Studio config for the Sanity CLI (e.g. `npx sanity schema deploy`).
 * The website's /studio page does NOT import this file: it reads the env on the server
 * and builds the same config with sanity/config.ts, so no env values reach the browser bundle.
 */
import { createStudioConfig } from "./sanity/config";
import { sanityProject } from "./sanity/env";

// The Sanity CLI doesn't read .env.local by itself
try {
  process.loadEnvFile(".env.local");
} catch {}

export default createStudioConfig(sanityProject());
