import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { GalleryBrowser } from "@/components/gallery-page/gallery-browser";
import { FadeUp } from "@/components/motion";
import { SiteProvider } from "@/components/providers/site-content";
import { Footer, Navbar } from "@/components/sections";
import { AccentText } from "@/components/shared/accent-text";
import { Breadcrumb } from "@/components/shared/breadcrumb";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { ui } from "@/content/ui";
import { getSiteContent } from "@/lib/sanity/content";
import { abs, jsonLdScript, ogImageUrl } from "@/lib/seo";
import { whatsappUrl } from "@/lib/whatsapp";

const text = ui.gallery.page;

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteContent();
  const image = site ? [{ url: ogImageUrl(site), width: 1200, height: 630, alt: site.seo?.ogImage?.alt || text.title }] : undefined;
  return {
    title: { absolute: text.title }, // already ends with the clinic name, so no " | Dent-O-Care" template
    description: text.description,
    alternates: { canonical: "/gallery" },
    openGraph: { type: "website", siteName: site?.name, title: text.title, description: text.description, url: "/gallery", images: image },
    twitter: { card: "summary_large_image", title: text.title, description: text.description, images: image },
  };
}

export default async function GalleryPage() {
  const site = await getSiteContent();
  if (!site?.gallery) notFound();

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: text.breadcrumb.home, item: abs(site, "/") },
      { "@type": "ListItem", position: 2, name: text.breadcrumb.current, item: abs(site, "/gallery") },
    ],
  };

  return (
    <SiteProvider value={site}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbLd)} />
      <Navbar />
      <main className="pt-28 pb-16 md:pt-36 md:pb-[120px]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Breadcrumb label={text.breadcrumb.label} items={[{ label: text.breadcrumb.home, href: "/" }, { label: text.breadcrumb.current }]} />

          {/* ---------- Header ---------- */}
          <div className="mx-auto mt-10 max-w-2xl text-center md:mt-12">
            <FadeUp y={16}>
              <p className="flex items-center justify-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-blue uppercase">
                <span aria-hidden className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30" />
                {text.eyebrow}
              </p>
            </FadeUp>
            <FadeUp delay={0.05} y={16}>
              <h1 className="mt-4 text-[38px] leading-[1.05] font-medium tracking-[-0.03em] text-midnight md:text-[52px] lg:text-[60px] [&_em]:text-[1.04em] [&_em]:text-blue">
                <AccentText text={text.heading} />
              </h1>
            </FadeUp>
            <FadeUp delay={0.15} y={16}>
              <p className="mx-auto mt-5 max-w-[560px] text-base leading-relaxed text-body md:text-[17px]">{text.text}</p>
            </FadeUp>
          </div>

          <GalleryBrowser />

          {/* ---------- Call to action ---------- */}
          <FadeUp y={24} className="mt-16 md:mt-24">
            <div className="relative isolate overflow-hidden rounded-[24px] bg-midnight px-6 py-10 text-center md:rounded-[32px] md:px-12 md:py-14 lg:flex lg:items-center lg:justify-between lg:text-left">
              <div aria-hidden className="pointer-events-none absolute -top-40 -right-32 -z-10 size-[420px] rounded-full bg-blue opacity-20 blur-[100px]" />
              <h2 className="text-[32px] leading-[1.05] font-medium tracking-[-0.03em] text-white md:text-[44px] [&_em]:text-[1.04em] [&_em]:text-lime">
                <AccentText text={text.cta.title} />
              </h2>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center lg:mt-0 lg:shrink-0">
                <Button asChild variant="lime" className="focus-ring group/cta h-[52px] gap-3 px-7 text-base font-semibold hover:bg-lime">
                  <a href={text.cta.bookHref}>
                    {text.cta.bookLabel}
                    <ArrowRight aria-hidden className="size-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-1" />
                  </a>
                </Button>
                <a
                  href={whatsappUrl(site.contact.whatsappNumber, text.cta.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-6 text-base font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <WhatsAppIcon className="size-5 text-[#25D366]" />
                  {text.cta.whatsappLabel}
                </a>
              </div>
            </div>
          </FadeUp>
        </div>
      </main>
      <Footer site={site} onHome={false} />
    </SiteProvider>
  );
}
