import { buildLegacyTheme, defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { StudioLogo } from "./components/logo";
import { apiVersion } from "./lib/api-version";
import { schemaTypes, SINGLETON_TYPES } from "./schemas";
import { structure } from "./structure";

/**
 * Studio configuration. It takes the project id and dataset as arguments instead of
 * reading environment variables, so no env values are baked into the browser bundle:
 * the /studio page reads them on the server and passes them in.
 */

const theme = buildLegacyTheme({
  "--black": "#0A1B3D",
  "--white": "#FFFFFF",
  "--gray": "#4A5878",
  "--gray-base": "#4A5878",
  "--component-bg": "#FFFFFF",
  "--component-text-color": "#0A1B3D",
  "--brand-primary": "#2D5BFF",
  "--default-button-color": "#4A5878",
  "--default-button-primary-color": "#2D5BFF",
  "--default-button-success-color": "#3B9C5A",
  "--default-button-warning-color": "#C98A00",
  "--default-button-danger-color": "#D64545",
  "--state-info-color": "#2D5BFF",
  "--state-success-color": "#3B9C5A",
  "--state-warning-color": "#C98A00",
  "--state-danger-color": "#D64545",
  "--main-navigation-color": "#0A1B3D",
  "--main-navigation-color--inverted": "#FFFFFF",
  "--focus-color": "#D4F25A",
});

// Singletons can only be edited and published: no "Duplicate", "Delete" or "Unpublish"
const SINGLETON_ACTIONS = new Set(["publish", "discardChanges", "restore"]);

export function createStudioConfig({ projectId, dataset }: { projectId: string; dataset: string }) {
  return defineConfig({
    name: "default",
    title: "Dent-O-Care Admin",
    basePath: "/studio",
    projectId,
    dataset,
    icon: StudioLogo,
    theme,
    plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
    schema: {
      types: schemaTypes,
      // Singletons can't be created again from the "+ Create" menu
      templates: (templates) => templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
    },
    document: {
      actions: (input, context) =>
        SINGLETON_TYPES.has(context.schemaType) ? input.filter(({ action }) => action && SINGLETON_ACTIONS.has(action)) : input,
      newDocumentOptions: (prev) => prev.filter((item) => !SINGLETON_TYPES.has(item.templateId)),
    },
  });
}
