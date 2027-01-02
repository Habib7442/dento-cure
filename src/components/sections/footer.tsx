import { cacheLife } from "next/cache";
import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextReveal } from "@/components/motion";
import { SocialIcon } from "@/components/shared/social-icons";
import { ToothIcon } from "@/components/shared/tooth-icon";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import type { SiteContent } from "@/lib/sanity/content";
import { hoursLines } from "@/lib/hours";
import { pageHref } from "@/lib/links";
import { BackToTop, LinkArrow, TreatmentLinks, Wordmark, linkClass } from "./footer-parts";

// The copyright year. Cached (refreshed daily), because the page is prerendered.
async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const headingClass = "text-[13px] font-semibold tracking-[0.14em] text-softblue uppercase";
const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/** onHome: false on other pages (e.g. /gallery), so section links go to "/#about" etc. */
export async function Footer({ site, onHome = true }: { site: SiteContent; onHome?: boolean }) {
  const year = await getCurrentYear();
  const { footer, contact, social } = site;
  const { address } = contact;

  return (
    <footer id="footer" className="p-2 md:p-3">
      {/* @container: the wordmark size follows the card width (cqw units) */}
      <div className="@container relative isolate overflow-hidden rounded-[24px] bg-midnight px-5 pt-14 pb-6 text-white md:rounded-[32px] md:px-10 md:pt-20 md:pb-8 lg:px-16">
        {/* Soft blue glow, top left */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-56 -left-48 -z-10 size-[620px] rounded-full bg-blue opacity-[0.12] blur-[120px]"
        />

        <div className="relative mx-auto max-w-6xl">
          {/* ---------- Closing call to action ---------- */}
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12">
            <TextReveal
              as="h2"
              text={footer.cta.title}
              className="max-w-[14ch] text-[36px] leading-[1.05] font-medium tracking-[-0.03em] text-white md:text-[48px] lg:text-[52px]"
              accentClassName="text-[1.04em] text-lime"
            />
            <div className="flex flex-col gap-3 md:flex-row">
              <Button
                asChild
                variant="lime"
                className="focus-ring group/cta h-[52px] gap-3 px-7 text-base font-semibold hover:bg-lime"
              >
                <a href={pageHref(footer.cta.bookHref, onHome)}>
                  {footer.cta.bookLabel}
                  <ArrowRight
                    aria-hidden
                    className="size-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-1"
                  />
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="focus-ring h-[52px] gap-2.5 border-white/50 bg-white/10 px-7 text-base font-semibold text-white backdrop-blur-md hover:bg-white hover:text-midnight"
              >
                <a href={contact.phoneLink}>
                  <Phone aria-hidden className="size-[18px]" />
                  {footer.cta.callLabel}
                </a>
              </Button>
            </div>
          </div>

          <hr className="my-14 border-white/10" />

          {/* ---------- Columns ----------
              Mobile/tablet: brand, then Quick links + Treatments side by side, then Visit us.
              Desktop: four columns. */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-[1.15fr_0.8fr_0.95fr_1.5fr] lg:gap-x-10">
            {/* Brand */}
            <div className="col-span-2 lg:col-span-1">
              <a href={onHome ? "#home" : "/"} aria-label={site.ui.nav.aria.home} className="focus-ring inline-flex items-center gap-2.5 rounded-full">
                <span className="grid size-9 place-items-center rounded-full bg-lime text-midnight">
                  <ToothIcon className="size-5" />
                </span>
                <span className="font-heading text-xl font-semibold tracking-tight text-white">{site.shortName}</span>
              </a>
              <p className="mt-5 max-w-[17rem] text-[15px] leading-relaxed text-white/60">{footer.tagline}</p>
              <ul aria-label={footer.socialLabel} className="mt-6 flex flex-wrap gap-2.5">
                {social
                  .filter((s) => s.href)
                  .map((s) => (
                    <li key={s.href}>
                      <a
                        href={s.href}
                        {...external}
                        aria-label={s.label}
                        className="focus-ring grid size-10 place-items-center rounded-full border border-white/20 text-white transition-colors duration-200 hover:border-lime hover:bg-lime hover:text-midnight"
                      >
                        <SocialIcon icon={s.icon} className="size-[18px]" />
                      </a>
                    </li>
                  ))}
              </ul>
            </div>

            {/* Quick links */}
            <nav aria-labelledby="footer-quick-links">
              <h3 id="footer-quick-links" className={headingClass}>
                {footer.quickLinksTitle}
              </h3>
              <ul className="mt-5 grid gap-3">
                {footer.quickLinks.map((link) => (
                  <li key={link.href}>
                    <a href={pageHref(link.href, onHome)} className={linkClass}>
                      {link.label}
                      <LinkArrow />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Treatments */}
            <nav aria-labelledby="footer-treatments">
              <h3 id="footer-treatments" className={headingClass}>
                {footer.treatmentsTitle}
              </h3>
              <div className="mt-5">
                <TreatmentLinks onHome={onHome} items={(site.services?.items ?? []).map((s) => ({ id: s.id, title: s.title }))} />
              </div>
            </nav>

            {/* Visit us */}
            <div className="col-span-2 lg:col-span-1">
              <h3 className={headingClass}>{footer.visitTitle}</h3>
              <address className="mt-5 grid gap-3.5 text-[15px] leading-snug text-white/70 not-italic">
                <p className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />
                  <span>
                    {address.street}, {address.area}, {address.city} ({address.district}), {address.state} {address.postalCode}
                  </span>
                </p>
                <p className="flex gap-3">
                  <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />
                  <a href={contact.phoneLink} className="focus-ring rounded-sm transition-colors hover:text-lime">
                    {contact.phone}
                  </a>
                </p>
                <p className="flex gap-3">
                  <WhatsAppIcon className="mt-0.5 size-4 shrink-0 text-lime" />
                  <a href={contact.whatsappLink} {...external} className="focus-ring rounded-sm transition-colors hover:text-lime">
                    {/* Same number as the phone line above? Then don't repeat it */}
                    {contact.whatsapp === contact.phone ? site.quickActions.whatsappLabel : contact.whatsapp}
                  </a>
                </p>
                <p className="flex gap-3">
                  <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />
                  <a href={`mailto:${contact.email}`} className="focus-ring rounded-sm transition-colors hover:text-lime">
                    {contact.email}
                  </a>
                </p>
                <p className="flex gap-3">
                  <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-lime" />
                  <span>
                    {hoursLines(site.openingHours).map((h) => (
                      <span key={h.days} className="block">
                        {h.days}: {h.time}
                      </span>
                    ))}
                  </span>
                </p>
              </address>

              {/* Map */}
              <div className="mt-6 overflow-hidden rounded-[16px] border border-white/10 bg-white/5">
                <iframe
                  src={contact.mapsEmbed}
                  title={footer.mapTitle}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="block h-[140px] w-full border-0"
                />
              </div>
              <a
                href={contact.mapsLink}
                {...external}
                className="focus-ring group/link mt-3 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-lime"
              >
                {footer.directionsLabel}
                <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover/link:translate-x-1" />
              </a>
            </div>
          </div>

          {/* Space for the big wordmark (it sits behind the bottom bar, cut off by the card edge) */}
          <div aria-hidden className="h-[max(48px,calc(15cqw-96px))]" />

          {/* ---------- Bottom bar ---------- */}
          <div className="relative z-10 border-t border-white/10 pt-6">
            <div className="flex flex-col items-center gap-4 text-center text-sm text-white/60 md:flex-row md:justify-between md:text-left">
              <p>{footer.copyright.replace("{year}", String(year))}</p>
              <nav aria-label="Legal" className="flex gap-5">
                {footer.legalLinks.map((link) => (
                  <Link key={link.href} href={link.href} className="focus-ring rounded-sm transition-colors hover:text-lime">
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="flex items-center gap-4">
                {footer.credit.text &&
                  (footer.credit.url ? (
                    <a href={footer.credit.url} {...external} className="focus-ring rounded-sm transition-colors hover:text-lime">
                      {footer.credit.text}
                    </a>
                  ) : (
                    <span>{footer.credit.text}</span>
                  ))}
                <BackToTop label={footer.backToTopLabel} />
              </div>
            </div>
            <p className="mt-5 text-center text-xs leading-relaxed text-white/60 md:text-left">{footer.medicalNote}</p>
          </div>
        </div>

        <Wordmark text={footer.wordmark} />
      </div>
    </footer>
  );
}
