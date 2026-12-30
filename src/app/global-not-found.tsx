import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Phone } from "lucide-react";
import { ToothIcon } from "@/components/shared/tooth-icon";
import { getClinicAndSeo } from "@/lib/sanity/content";
import { fontVariables } from "./fonts";
import "./globals.css";

/**
 * 404 page for any URL that doesn't exist (the site and the Studio have separate root layouts,
 * so this full page is used instead of a not-found.tsx inside one of them).
 */
// Next.js adds <meta name="robots" content="noindex"> to 404 pages itself
export const metadata: Metadata = {
  title: "Page not found",
};

export default async function GlobalNotFound() {
  const { clinic } = await getClinicAndSeo();
  const name = clinic?.name ?? "Dent-O-Care";

  return (
    <html lang="en-IN" className={fontVariables}>
      <body className="min-h-screen">
        <main className="grid min-h-screen place-items-center px-4 py-16">
          <div className="relative isolate w-full max-w-xl overflow-hidden rounded-[32px] bg-midnight px-6 py-14 text-center text-white md:px-12 md:py-16">
            <div
              aria-hidden
              className="pointer-events-none absolute -top-40 -right-32 -z-10 size-[420px] rounded-full bg-blue opacity-20 blur-[100px]"
            />
            <Link href="/" aria-label={`${name} home`} className="focus-ring mx-auto inline-flex items-center gap-2.5 rounded-full">
              <span className="grid size-10 place-items-center rounded-full bg-lime text-midnight">
                <ToothIcon className="size-5" />
              </span>
              <span className="font-heading text-xl font-semibold tracking-tight">{name}</span>
            </Link>

            <p className="mt-10 font-heading text-[72px] leading-none font-semibold tracking-[-0.04em] text-lime md:text-[96px]">404</p>
            <h1 className="mt-4 font-heading text-[28px] leading-tight font-medium tracking-[-0.02em] md:text-[34px]">
              This page <em className="font-accent font-normal text-lime italic">doesn&apos;t</em> exist
            </h1>
            <p className="mx-auto mt-4 max-w-sm text-base leading-relaxed text-white/70">
              The link may be old or mistyped. Head back to the home page, or give us a call and we&apos;ll help you.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/"
                className="focus-ring inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-lime px-7 text-base font-semibold text-midnight"
              >
                <ArrowLeft aria-hidden className="size-4" />
                Back to home
              </Link>
              {clinic && (
                <a
                  href={clinic.contact.phoneLink}
                  className="focus-ring inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full border border-white/50 bg-white/10 px-7 text-base font-semibold text-white transition-colors hover:bg-white hover:text-midnight"
                >
                  <Phone aria-hidden className="size-[18px]" />
                  {clinic.contact.phone}
                </a>
              )}
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
