"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  HeartHandshake,
  Languages,
  MessageCircle,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE, FadeUp, Stagger, StaggerItem, TextReveal, VIEWPORT } from "@/components/motion";
import { SiteImage } from "@/components/shared/site-image";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { useSite } from "@/components/providers/site-content";
import { initials } from "@/lib/initials";
import { whatsappUrl } from "@/lib/whatsapp";

// Icon names chosen in the Studio → lucide icons
const ICONS: Record<string, LucideIcon> = {
  "heart-handshake": HeartHandshake,
  "message-circle": MessageCircle,
  "shield-check": ShieldCheck,
};

export function Doctors() {
  const { doctor, doctorSection, contact } = useSite();
  const reduce = useReducedMotion();
  if (!doctor || !doctorSection) return null;

  return (
    // Top space: normally from the Results section above. When Results is hidden (no consented cases),
    // the dark Services card is right above, so add the same space here.
    <section
      id="doctors"
      aria-labelledby="doctors-heading"
      className="px-4 pb-16 sm:px-6 md:pb-[120px] [#services+&]:pt-14 md:[#services+&]:pt-[108px]"
    >
      {/* ---------- Header ---------- */}
      <div className="mx-auto max-w-2xl text-center">
        <FadeUp y={16}>
          <p className="flex items-center justify-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-blue uppercase">
            <span aria-hidden className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30" />
            {doctorSection.eyebrow}
          </p>
        </FadeUp>
        <TextReveal
          as="h2"
          id="doctors-heading"
          text={doctorSection.title}
          delay={0.05}
          className="mt-4 text-[34px] leading-[1.05] font-medium tracking-[-0.03em] text-midnight md:text-[44px] lg:text-[48px]"
          accentClassName="text-[1.04em] text-blue"
        />
      </div>

      {/* ---------- Profile card ---------- */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={VIEWPORT}
        transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE }}
        className="mx-auto mt-10 grid max-w-[1120px] rounded-[32px] border border-softblue/70 bg-white p-3 shadow-[0_24px_60px_-32px_rgb(10_27_61/0.25)] md:mt-14 md:p-6 lg:grid-cols-[42%_1fr]"
      >
        {/* Photo: 4:5 on mobile, a wide head-and-shoulders crop on tablets, full card height on desktop */}
        <motion.div
          initial={{ clipPath: "inset(100% 0% 0% 0% round 24px)" }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0% round 24px)" }}
          viewport={VIEWPORT}
          transition={reduce ? { duration: 0 } : { duration: 1.1, delay: 0.15, ease: EASE }}
          // bg = the portrait's soft blue backdrop, so there's no visible edge while it loads
          className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-[#A8C7F8] md:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[480px]"
        >
          <SiteImage
            image={doctor.photo}
            sizes="(min-width: 1120px) 450px, (min-width: 1024px) 42vw, 100vw"
            className="absolute inset-0 bg-[#A8C7F8]"
            // Face well above the experience strip; tablets show a wide 16:10 crop, so a bit higher there
            ignoreHotspot
            imageClassName="object-[center_25%] md:object-[center_15%] lg:object-[center_25%]"
            fallback={
              <div className="flex flex-col items-center pb-16 text-center">
                <span className="font-accent text-[96px] leading-none text-midnight italic md:text-[120px]">
                  {initials(doctor.name)}
                </span>
                <span className="mt-3 text-sm font-medium text-midnight/70">{doctor.name}</span>
              </div>
            }
          />

          {/* Experience strip, inside the photo frame */}
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-[14px] bg-midnight/60 px-4 py-3 text-white backdrop-blur-md md:inset-x-4 md:bottom-4">
            <span className="font-heading text-[32px] leading-none font-semibold tracking-[-0.02em]">
              {doctor.experienceYears}+
            </span>
            <span className="max-w-[9rem] text-[13px] leading-snug text-white/85">{doctorSection.experienceLabel}</span>
          </div>
        </motion.div>

        {/* Details */}
        <Stagger gap={0.07} delay={0.2} className="px-2 pt-7 pb-3 md:px-6 md:pt-9 md:pb-4 lg:self-center lg:px-8 lg:py-6">
          <StaggerItem>
            <h3 className="font-heading text-[32px] leading-[1.1] font-medium tracking-[-0.02em] text-balance text-midnight md:text-[34px] lg:text-[40px]">
              {doctor.name}
            </h3>
          </StaggerItem>

          <StaggerItem>
            <p className="mt-2 text-base text-body md:text-[17px]">{doctor.title}</p>
          </StaggerItem>

          <StaggerItem>
            {/* Qualification chips, then the college on the same line (wraps below on small screens) */}
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
              <ul className="flex flex-wrap gap-2">
                {doctor.qualifications.map((q) => (
                  <li key={q} className="rounded-full bg-softblue/30 px-3 py-1 text-[13px] font-medium text-blue">
                    {q}
                  </li>
                ))}
              </ul>
              {/* College: hidden while the field is empty in the Studio */}
              {doctor.college && (
                <p className="flex items-center gap-3 text-sm text-body">
                  <span aria-hidden className="size-1 rounded-full bg-body/50" />
                  {doctor.college}
                </p>
              )}
            </div>
          </StaggerItem>

          <StaggerItem>
            <blockquote className="my-7 border-l-[3px] border-lime pl-5 font-accent text-[20px] leading-[1.35] text-midnight italic md:my-8 md:text-[24px]">
              <p>“{doctor.quote}”</p>
            </blockquote>
          </StaggerItem>

          <StaggerItem>
            <p className="text-base leading-relaxed text-body">{doctor.bio}</p>
          </StaggerItem>

          <StaggerItem>
            {/* Vertical list (icon left) on mobile; three in a row from tablet up */}
            <ul className="mt-7 grid gap-3 md:grid-cols-3 md:gap-6">
              {doctor.highlights.map((h) => {
                const Icon = ICONS[h.icon] ?? ShieldCheck;
                return (
                  <li key={h.text} className="flex items-center gap-3 md:flex-col md:items-start md:gap-2.5">
                    <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-softblue/50 text-blue">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-[15px] leading-snug text-midnight/85">{h.text}</span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 flex items-center gap-2 text-sm text-body">
              <Languages aria-hidden className="size-4 text-blue" />
              {doctorSection.speaksLabel} {doctor.languages.join(", ")}
            </p>
          </StaggerItem>

          <StaggerItem>
            <div className="mt-7 flex flex-col gap-2.5 md:flex-row md:flex-wrap md:gap-3">
              <Button
                asChild
                variant="lime"
                className="focus-ring group/cta h-[52px] gap-3 px-7 text-base font-semibold hover:bg-lime"
              >
                <a href={doctorSection.bookCta.href}>
                  {doctorSection.bookCta.label}
                  <ArrowRight
                    aria-hidden
                    className="size-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-1"
                  />
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="focus-ring h-[52px] gap-2.5 border-midnight bg-transparent px-6 text-base font-semibold text-midnight hover:bg-midnight hover:text-white"
              >
                <a href={whatsappUrl(contact.whatsappNumber, doctorSection.whatsappCta.message)} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon className="size-[18px]" />
                  {doctorSection.whatsappCta.label}
                </a>
              </Button>
            </div>
          </StaggerItem>
        </Stagger>
      </motion.div>
    </section>
  );
}
