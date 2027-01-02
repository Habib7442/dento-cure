"use client";

import { motion } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowRight, ArrowUp } from "lucide-react";
import { selectServiceForBooking } from "@/lib/booking-service";
import { useMediaQuery } from "@/hooks/use-media-query";

const linkClass =
  "focus-ring group/link inline-flex items-center gap-1 rounded-sm text-[15px] text-white/70 transition-colors duration-200 hover:text-lime";

/** Small arrow that slides in on hover */
export function LinkArrow() {
  return (
    <ArrowRight
      aria-hidden
      className="size-3.5 w-0 -translate-x-1 opacity-0 transition-all duration-300 ease-out group-hover/link:w-3.5 group-hover/link:translate-x-0 group-hover/link:opacity-100"
    />
  );
}

/** Treatment links: scroll to the booking form with that treatment pre-selected (?service=id) */
export function TreatmentLinks({ items, onHome = true }: { items: { id: string; title: string }[]; onHome?: boolean }) {
  const lenis = useLenis();
  return (
    <ul className="grid gap-3">
      {items.map((service) => (
        <li key={service.id}>
          <a
            href={`${onHome ? "" : "/"}?service=${service.id}#booking`}
            onClick={(event) => {
              if (!onHome) return; // other pages: open the home page booking form
              event.preventDefault();
              selectServiceForBooking(service.id);
              lenis?.scrollTo("#booking");
            }}
            className={linkClass}
          >
            {service.title}
            <LinkArrow />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function BackToTop({ label }: { label: string }) {
  const lenis = useLenis();
  return (
    <button
      type="button"
      onClick={() => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" }))}
      aria-label={label}
      className="focus-ring grid size-11 shrink-0 place-items-center rounded-full bg-lime text-midnight transition-transform duration-300 hover:-translate-y-0.5"
    >
      <ArrowUp aria-hidden className="size-5" />
    </button>
  );
}

/** Huge faint "Dent-O-Care" at the bottom of the card, cut off by the card edge */
export function Wordmark({ text }: { text: string }) {
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-[24%] justify-center">
      <motion.p
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={reduce ? { duration: 0 } : { duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="font-heading text-[18.8cqw] leading-none font-semibold tracking-[-0.045em] whitespace-nowrap text-white/[0.06] select-none"
      >
        {text}
      </motion.p>
    </div>
  );
}

export { linkClass };
