import type { Metadata } from "next";
import { metadata as studioMetadata, viewport as studioViewport } from "next-sanity/studio";

/**
 * Separate root layout for the Studio: none of the website's navbar, footer,
 * smooth scroll or WhatsApp button, and never indexed by search engines.
 */
export const metadata: Metadata = {
  ...studioMetadata,
  title: "Dent-O-Care Admin",
  robots: { index: false, follow: false },
};

export const viewport = studioViewport;

export default function StudioLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
