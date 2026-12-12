import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { site } from "@/content/site";

// TODO: replace with the clinic's real terms before launch
export const metadata: Metadata = {
  title: "Terms | " + site.name,
  robots: { index: false },
};

export default function Page() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-24 md:py-32">
      <Link href="/" className="focus-ring inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-blue">
        <ArrowLeft aria-hidden className="size-4" />
        Back to {site.name}
      </Link>
      <h1 className="mt-8 font-heading text-[40px] leading-tight font-medium tracking-[-0.03em] text-midnight">Terms</h1>
      <p className="mt-6 text-base leading-relaxed text-body">
        These are placeholder terms of use. Information on this website is for general awareness and is not a substitute for a consultation with a dentist. The full terms will be added before launch.
      </p>
    </main>
  );
}
