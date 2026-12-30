import { sanityProject } from "../../../../sanity/env";
import { Studio } from "./studio";

/**
 * Sanity Studio at /studio.
 * The project id and dataset are read here, on the server, and passed to the Studio.
 * (The Studio runs in the browser and needs them to talk to Sanity; they are public
 * identifiers, not secrets. The API tokens are never sent to the browser.)
 */
export default function StudioPage() {
  const { projectId, dataset } = sanityProject();
  return <Studio projectId={projectId} dataset={dataset} />;
}
