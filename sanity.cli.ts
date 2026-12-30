import { defineCliConfig } from "sanity/cli";
import { sanityProject } from "./sanity/env";

// The Sanity CLI doesn't read .env.local by itself
try {
  process.loadEnvFile(".env.local");
} catch {}

export default defineCliConfig({
  api: sanityProject(),
  // npm run typegen: types for the schemas and the website's GROQ queries
  typegen: {
    path: "./src/lib/sanity/**/*.ts",
    schema: "./sanity/extract.json",
    generates: "./src/lib/sanity/types.ts",
  },
});
