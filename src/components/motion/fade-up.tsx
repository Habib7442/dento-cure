"use client";

import { motion, useReducedMotion } from "motion/react";
import { DURATION, EASE, VIEWPORT } from "./ease";

type FadeUpProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  /** Distance in px it slides up from. */
  y?: number;
  /** Animate right away on page load instead of when scrolled into view. */
  immediate?: boolean;
};

/** Fades in and slides up once when scrolled into view (or on load with `immediate`). */
export function FadeUp({ children, className, delay = 0, y = 24, immediate = false }: FadeUpProps) {
  const reduce = useReducedMotion();
  const shown = { opacity: 1, y: 0 };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      {...(immediate ? { animate: shown } : { whileInView: shown, viewport: VIEWPORT })}
      transition={reduce ? { duration: 0 } : { duration: DURATION, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
