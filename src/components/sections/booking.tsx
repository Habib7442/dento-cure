"use client";

import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { ArrowRight, Clock, MapPin, Phone } from "lucide-react";
import { EASE, FadeUp, TextReveal, VIEWPORT } from "@/components/motion";
import { SiteImage } from "@/components/shared/site-image";
import { useSite } from "@/components/providers/site-content";
import { useMediaQuery } from "@/hooks/use-media-query";
import { hoursLines } from "@/lib/hours";
import type { BookingContent } from "./booking-form";

// The form is its own chunk: still rendered on the server (same HTML), but its code loads separately
const BookingForm = dynamic(() => import("./booking-form").then((m) => m.BookingForm));

export function Booking() {
  const { booking } = useSite();
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  if (!booking) return null;

  return (
    // Top spacing comes from the FAQ section above (its 64px / 120px bottom padding)
    <section id="booking" aria-labelledby="booking-heading" className="px-4 pb-16 sm:px-6 md:pb-[120px]">
      {/* ---------- Header ---------- */}
      <div className="mx-auto max-w-2xl text-center">
        <FadeUp y={16}>
          <p className="flex items-center justify-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-blue uppercase">
            <span aria-hidden className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30" />
            {booking.eyebrow}
          </p>
        </FadeUp>
        <TextReveal
          as="h2"
          id="booking-heading"
          text={booking.title}
          delay={0.05}
          className="mt-4 text-[34px] leading-[1.05] font-medium tracking-[-0.03em] text-midnight md:text-[44px] lg:text-[48px]"
          accentClassName="text-[1.04em] text-blue"
        />
        <FadeUp delay={0.2} y={16}>
          <p className="mx-auto mt-5 max-w-[34rem] text-base leading-relaxed text-body md:text-[17px]">{booking.text}</p>
        </FadeUp>
      </div>

      {/* ---------- Card ---------- */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={VIEWPORT}
        transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE }}
        className="mx-auto mt-10 grid max-w-[1180px] rounded-[32px] border border-softblue/70 bg-white p-2.5 shadow-[0_24px_60px_-32px_rgb(10_27_61/0.25)] md:mt-14 md:p-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[42%_minmax(0,1fr)]"
      >
        {/* Form (first on mobile and tablet, right column on desktop) */}
        <div className="px-4 pt-5 pb-4 md:px-8 md:py-8 lg:col-start-2 lg:row-start-1 lg:px-10">
          <BookingForm reduce={reduce} booking={booking} />
        </div>

        {/* Photo + clinic info */}
        <motion.div
          initial={{ clipPath: "inset(100% 0% 0% 0% round 24px)" }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0% round 24px)" }}
          viewport={VIEWPORT}
          transition={reduce ? { duration: 0 } : { duration: 1.1, delay: 0.15, ease: EASE }}
          className="relative mt-2 aspect-[4/5] overflow-hidden rounded-[24px] bg-softblue md:aspect-[16/11] lg:col-start-1 lg:row-start-1 lg:mt-0 lg:aspect-auto lg:h-full lg:min-h-[640px]"
        >
          <SiteImage
            image={booking.image}
            sizes="(min-width: 1180px) 480px, (min-width: 1024px) 42vw, 100vw"
            className="absolute inset-0"
            imageClassName="object-top md:object-[center_20%]"
          />
          <InfoCard booking={booking} />
        </motion.div>
      </motion.div>
    </section>
  );
}

function InfoCard({ booking }: { booking: BookingContent }) {
  const { contact, openingHours } = useSite();
  const { address } = contact;
  const rowClass = "flex gap-2.5 text-[13px] leading-snug md:gap-3 md:text-sm";
  const iconClass = "mt-0.5 size-4 shrink-0 text-lime";
  return (
    <div className="absolute inset-x-2 bottom-2 rounded-[20px] bg-midnight/85 p-4 text-white backdrop-blur-md md:inset-x-4 md:bottom-4 md:p-5">
      <ul className="grid gap-2.5 md:gap-3">
        <li className={rowClass}>
          <MapPin aria-hidden className={iconClass} />
          <span>
            <span className="sr-only">{booking.info.addressLabel}: </span>
            {address.street}, {address.area}, {address.city} ({address.district}), {address.state} {address.postalCode}
          </span>
        </li>
        <li className={rowClass}>
          <Clock aria-hidden className={iconClass} />
          <span>
            <span className="sr-only">{booking.info.hoursLabel}: </span>
            {hoursLines(openingHours).map((h) => (
              <span key={h.days} className="block">
                {h.days}: {h.time}
              </span>
            ))}
          </span>
        </li>
        <li className={rowClass}>
          <Phone aria-hidden className={iconClass} />
          <a href={contact.phoneLink} className="focus-ring rounded-sm underline-offset-4 hover:underline">
            <span className="sr-only">{booking.info.phoneLabel}: </span>
            {contact.phone}
          </a>
        </li>
      </ul>
      <a
        href={contact.mapsLink}
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring group/dir mt-3 inline-flex items-center gap-1.5 rounded-sm text-[13px] font-semibold text-lime md:mt-4 md:text-sm"
      >
        {booking.info.directionsLabel}
        <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover/dir:translate-x-1" />
      </a>
    </div>
  );
}
