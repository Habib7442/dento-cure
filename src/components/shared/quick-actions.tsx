"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { site } from "@/content/site";
import { useMediaQuery } from "@/hooks/use-media-query";
import { whatsappUrl } from "@/lib/whatsapp";

const { quickActions: qa } = site;

/** Gap (px) before the footer's top edge reaches the screen: the button is already gone by then */
const FOOTER_GAP = 80;

/**
 * True between the end of the hero (or 400px on pages without a hero) and the footer.
 * Checked on every scroll/resize, so it hides as soon as the footer comes near and shows
 * again when scrolling back up.
 */
function useFloatingZone() {
  const [inZone, setInZone] = useState(false);
  useEffect(() => {
    const hero = document.getElementById("home");
    const footer = document.getElementById("footer");
    const update = () => {
      const limit = hero ? hero.offsetTop + hero.offsetHeight - 80 : 400;
      const pastHero = window.scrollY > limit;
      const footerNear = footer ? footer.getBoundingClientRect().top < window.innerHeight + FOOTER_GAP : false;
      setInZone(pastHero && !footerNear);
    };
    const raf = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return inZone;
}

/**
 * Floating WhatsApp button (tablet/desktop, bottom right).
 * Appears after the hero; fades + scales out before the footer (and its back-to-top button) comes into view.
 */
export function QuickActions() {
  const desktop = useMediaQuery("(min-width: 768px)");
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const inZone = useFloatingZone();
  const waHref = whatsappUrl(qa.whatsappMessage);

  const showFloating = desktop && inZone;
  const duration = reduce ? 0 : 0.35;

  return (
    <AnimatePresence>
        {showFloating && (
          <motion.a
            key="wa-float"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={qa.whatsappLabel}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
            className="focus-ring group/wa fixed right-6 bottom-6 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_28px_-8px_rgb(10_27_61/0.45)]"
          >
            <WhatsAppIcon className="size-7" />
            {/* Label slides out on hover / keyboard focus */}
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2 translate-x-2 rounded-full bg-white px-3.5 py-2 text-sm font-medium whitespace-nowrap text-midnight opacity-0 shadow-[0_8px_24px_-10px_rgb(10_27_61/0.4)] transition-all duration-300 ease-out group-hover/wa:translate-x-0 group-hover/wa:opacity-100 group-focus-visible/wa:translate-x-0 group-focus-visible/wa:opacity-100"
            >
              {qa.whatsappLabel}
            </span>
          </motion.a>
        )}
    </AnimatePresence>
  );
}
