"use client";

import { createContext, useContext } from "react";
import type { SiteContent } from "@/lib/sanity/content";

/** The website content from Sanity, loaded on the server and shared with the sections. */
const SiteContext = createContext<SiteContent | null>(null);

export function SiteProvider({ value, children }: { value: SiteContent; children: React.ReactNode }) {
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error("useSite() must be used inside <SiteProvider>");
  return site;
}
