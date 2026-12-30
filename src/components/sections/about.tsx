"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteImage } from "@/components/shared/site-image";
import { EASE, FadeUp, Stagger, StaggerItem, TextReveal, VIEWPORT } from "@/components/motion";
import { useSite } from "@/components/providers/site-content";
import type { CmsImage } from "@/lib/cms-image";
import { initials } from "@/lib/initials";

export function About() {
  const { about, doctor } = useSite();
  if (!about) return null;
  return (
    <section id="about" aria-labelledby="about-heading" className="pt-[72px] pb-20 md:pt-[90px] md:pb-[120px]">
      {/* Desktop: 12-column grid, images in columns 1–6, text in columns 7–11, 64px gap */}
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-0">
        {/* ---------- Text (first on phones & tablets, right column on desktop) ---------- */}
        <div className="lg:col-span-5 lg:col-start-7 lg:row-start-1">
          <FadeUp y={16}>
            <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-blue uppercase">
              <span aria-hidden className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30" />
              {about.eyebrow}
            </p>
          </FadeUp>

          <TextReveal
            as="h2"
            id="about-heading"
            text={about.title}
            delay={0.05}
            className="mt-4 text-[36px] leading-[1.05] font-medium tracking-[-0.03em] text-midnight md:text-[44px] lg:text-[52px]"
            accentClassName="text-[1.04em] text-blue"
          />

          <FadeUp delay={0.2} y={16}>
            <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-body md:text-[17px]">{about.text}</p>
          </FadeUp>

          <Stagger as="ul" delay={0.3} gap={0.08} className="mt-7 space-y-3.5">
            {about.points.map((point) => (
              <StaggerItem as="li" key={point} className="flex items-start gap-3">
                <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-lime">
                  <Check className="size-3.5 text-midnight" strokeWidth={3} />
                </span>
                <span className="text-[15px] text-midnight md:text-base">{point}</span>
              </StaggerItem>
            ))}
          </Stagger>

          {doctor && (
          <FadeUp delay={0.45} y={16}>
            <div className="mt-8 flex items-center gap-3 border-t border-softblue/70 pt-7">
              <SiteImage
                image={doctor.avatar}
                alt={doctor.name}
                sizes="44px"
                className="size-11 shrink-0 rounded-full"
                imageClassName="object-top"
                fallback={<span className="text-xs font-semibold text-midnight">{initials(doctor.name)}</span>}
              />
              <div>
                <p className="font-heading font-semibold text-midnight">{doctor.name}</p>
                <p className="text-sm text-body">
                  {doctor.title}, {doctor.qualifications.join(", ")}
                </p>
              </div>
            </div>
          </FadeUp>
          )}

          <FadeUp delay={0.55} y={16}>
            <Button
              asChild
              className="focus-ring group/cta mt-8 h-[52px] w-full gap-3 bg-midnight px-7 text-base font-semibold text-white hover:bg-midnight/90 md:w-auto"
            >
              <a href={about.cta.href}>
                {about.cta.label}
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-1"
                />
              </a>
            </Button>
          </FadeUp>
        </div>

        {/* ---------- Images ---------- */}
        <div className="px-3 sm:px-0 lg:col-span-6 lg:col-start-1 lg:row-start-1">
          <AboutImages mainImage={about.images[0]} sideImage={about.images[1]} />
        </div>
      </div>
    </section>
  );
}

function AboutImages({ mainImage, sideImage }: { mainImage: CmsImage | null; sideImage: CmsImage | null }) {
  const reduce = useReducedMotion();

  return (
    // Padding (right + bottom) makes room for the small image to overlap the big one's corner
    <div className="relative mx-auto w-full max-w-xl pr-[18%] pb-[20%] lg:max-w-none lg:pr-[12%] lg:pb-[16%]">
      <div className="relative">
        {/* Soft blue shape behind, offset to the top-left */}
        <div aria-hidden className="absolute -top-2 -left-2 size-full rounded-[32px] bg-softblue/60 md:-top-4 md:-left-4" />

        {/* Big image: wipes up from the bottom and settles from a slight zoom */}
        <motion.div
          className="relative aspect-[4/5] overflow-hidden rounded-[28px]"
          initial={{ clipPath: "inset(100% 0% 0% 0% round 28px)" }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0% round 28px)" }}
          viewport={VIEWPORT}
          transition={reduce ? { duration: 0 } : { duration: 1, ease: EASE }}
        >
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.06 }}
            whileInView={{ scale: 1 }}
            viewport={VIEWPORT}
            transition={reduce ? { duration: 0 } : { duration: 1.4, ease: EASE }}
          >
            <SiteImage
              image={mainImage}
              sizes="(min-width: 1024px) 540px, (min-width: 640px) 470px, 80vw"
              className="absolute inset-0"
            />
          </motion.div>
        </motion.div>
      </div>

      {/* Small square image, "cut into" the big one with a page-coloured border */}
      <FadeUp delay={0.45} className="absolute right-0 bottom-0 w-[45%] lg:w-[38%]">
        <div className="rounded-[28px] bg-page p-2">
          <SiteImage
            image={sideImage}
            sizes="(min-width: 1024px) 260px, 45vw"
            className="aspect-square rounded-[20px]"
          />
        </div>
      </FadeUp>
    </div>
  );
}
