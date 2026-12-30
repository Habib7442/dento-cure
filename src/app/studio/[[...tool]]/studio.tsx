"use client";

import { useMemo } from "react";
import { NextStudio } from "next-sanity/studio/client-component";
import { createStudioConfig } from "../../../../sanity/config";

export function Studio({ projectId, dataset }: { projectId: string; dataset: string }) {
  const config = useMemo(() => createStudioConfig({ projectId, dataset }), [projectId, dataset]);
  return <NextStudio config={config} />;
}
