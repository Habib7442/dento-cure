"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteImage } from "@/components/shared/site-image";
import { EASE, FadeUp, TextReveal } from "@/components/motion";
import { site } from "@/content/site";
import { initials } from "@/lib/initials";

const { hero, contact, nav, testimonials } = site;
const avatars = testimonials.items.slice(0, hero.trust.avatarCount);

/*
 * Layout
 * - Phones & tablets (below lg): solid midnight card. Text on top, photo below as its own rounded block.
 * - Desktop (lg and up): the photo fills the card behind the text, with a left gradient.
 * The rounded card is the only element that clips (overflow-hidden). There is one photo, and the
 * only animation on it is a small zoom-out on page load (no scroll effects).
 */
export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section id="home" className="p-2 md:p-3">
      <div className="relative isolate flex flex-col overflow-hidden rounded-[24px] bg-midnight md:rounded-[32px] lg:min-h-[max(640px,calc(100svh-24px))] lg:flex-row">
        {/* ---------- Content ---------- */}
        <div className="relative z-10 flex flex-col px-5 pt-24 pb-7 sm:px-8 md:pt-28 lg:flex-1 lg:justify-center lg:px-16 lg:pt-28 lg:pb-36">
          <div className="w-full max-w-[560px]">
            <FadeUp immediate delay={0.1} y={16}>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md sm:text-[13px]">
                <span aria-hidden className="size-1.5 rounded-full bg-lime shadow-[0_0_0_3px_rgb(212_242_90/0.25)]" />
                {hero.badge} {site.city}
              </span>
            </FadeUp>

            <TextReveal
              as="h1"
              immediate
              delay={0.25}
              text={hero.title}
              className="mt-5 text-[40px] leading-[1.05] font-medium tracking-[-0.035em] text-white sm:text-6xl lg:text-[72px] lg:leading-none"
              accentClassName="text-[1.06em] text-lime"
            />

            <FadeUp immediate delay={0.5} y={16}>
              <p className="mt-4 max-w-[30rem] text-base leading-relaxed text-white/75 md:mt-5 md:text-lg md:text-white/80">
                {hero.subtitle}
              </p>
            </FadeUp>

            <FadeUp immediate delay={0.6} y={16}>
              <div className="mt-7 flex items-center gap-2.5 md:mt-9 md:gap-3">
                <Button
                  asChild
                  variant="lime"
                  className="focus-ring group/cta h-[52px] flex-1 justify-between gap-3 pr-2.5 pl-[22px] text-base font-semibold hover:bg-lime md:h-14 md:flex-none md:gap-4 md:pr-2 md:pl-7 md:shadow-[0_10px_28px_-14px_rgb(212_242_90/0.45)] md:transition-[translate,box-shadow] md:duration-300 md:hover:-translate-y-0.5"
                >
                  <a href={hero.primaryCta.href}>
                    {hero.primaryCta.label}
                    <span
                      aria-hidden
                      className="grid size-8 place-items-center rounded-full bg-midnight text-lime transition-transform duration-300 ease-out group-hover/cta:translate-x-1 md:size-10"
                    >
                      <ArrowRight className="size-4" />
                    </span>
                  </a>
                </Button>

                <a
                  href={contact.phoneLink}
                  aria-label={nav.aria.call}
                  className="focus-ring inline-flex size-[52px] shrink-0 items-center justify-center gap-2.5 rounded-full border border-white/20 bg-white/10 text-base font-medium text-white backdrop-blur-md transition-colors duration-300 hover:bg-white/20 md:h-14 md:w-auto md:px-7"
                >
                  <Phone aria-hidden className="size-5 md:size-4" />
                  <span className="hidden md:inline">{hero.callCta.label}</span>
                </a>
              </div>
            </FadeUp>

            <FadeUp immediate delay={0.7} y={16}>
              <div className="mt-6 flex items-center gap-3 md:mt-8">
                <div className="flex shrink-0 -space-x-2.5">
                  {avatars.map((person) =>
                    person.photo ? (
                      <SiteImage
                        key={person.name}
                        src={person.photo}
                        alt={person.name}
                        sizes="32px"
                        className="size-8 rounded-full border-2 border-midnight"
                        fallback={
                          <span className="text-[10px] font-semibold tracking-wide text-midnight">
                            {initials(person.name)}
                          </span>
                        }
                      />
                    ) : (
                      <span
                        key={person.name}
                        className="grid size-8 place-items-center rounded-full border-2 border-midnight bg-softblue text-[10px] font-semibold tracking-wide text-midnight"
                      >
                        {initials(person.name)}
                      </span>
                    ),
                  )}
                </div>
                <p className="text-sm leading-snug text-white/85 md:whitespace-nowrap">
                  <span className="font-semibold text-white">{hero.trust.rating}</span>{" "}
                  <span aria-hidden className="text-lime">
                    ★
                  </span>{" "}
                  {hero.trust.text}
                </p>
              </div>
            </FadeUp>
          </div>
        </div>

        {/* ---------- Photo ----------
            Below lg: a rounded 4:3 block under the text.
            lg and up: fills the whole card behind the text. */}
        <div className="relative mx-3 mb-3 aspect-[4/3] overflow-hidden rounded-[20px] lg:absolute lg:inset-0 lg:z-0 lg:m-0 lg:aspect-auto lg:overflow-visible lg:rounded-none">
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={reduce ? { duration: 0 } : { duration: 1.6, ease: EASE }}
          >
            <Image
              src={hero.image.src}
              alt={hero.image.alt}
              fill
              preload
              loading="eager"
              sizes="100vw"
              className="object-cover object-[72%_center] lg:object-[70%_center]"
            />
          </motion.div>
          {/* Soft fade at the top edge of the photo block (phones & tablets) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-midnight/60 to-transparent lg:hidden"
          />
        </div>

        {/* ---------- Gradient overlay (desktop) ---------- */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] hidden bg-[linear-gradient(90deg,rgb(10_27_61/0.55)_0%,rgb(10_27_61/0.25)_30%,rgb(10_27_61/0)_55%)] lg:block"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] hidden bg-[linear-gradient(180deg,rgb(10_27_61/0.35)_0%,rgb(10_27_61/0)_20%,rgb(10_27_61/0)_75%,rgb(10_27_61/0.3)_100%)] lg:block"
        />
      </div>
    </section>
  );
}
