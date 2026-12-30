/**
 * Sanity settings from .env.local.
 *
 * SERVER-SIDE ONLY: import this from server components, sanity.cli.ts, sanity.config.ts
 * (CLI only) and scripts — never from a "use client" file. The Studio page reads the
 * project id and dataset here on the server and hands them to the Studio as props.
 * The tokens are only used by scripts (seed) and later by server-side fetching.
 */

function required(name: string, value: string | undefined) {
  if (!value) throw new Error(`Missing ${name} in .env.local`);
  return value;
}

export { apiVersion } from "./lib/api-version";

export function sanityProject() {
  return {
    projectId: required("NEXT_PUBLIC_SANITY_PROJECT_ID", process.env.NEXT_PUBLIC_SANITY_PROJECT_ID),
    dataset: required("NEXT_PUBLIC_SANITY_DATASET", process.env.NEXT_PUBLIC_SANITY_DATASET),
  };
}

/** Write token: scripts only (e.g. scripts/seed-sanity.ts). */
export function sanityWriteToken() {
  return required("SANITY_API_WRITE_TOKEN", process.env.SANITY_API_WRITE_TOKEN);
}
