"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { useStaticMode } from "@/lib/static-mode";
import { EASE } from "./ease";

type CountUpProps = {
  /** Final number, e.g. 12, 8000 or 4.9 (decimals are kept). */
  value: number;
  /** Fixed number of decimals (e.g. 1 shows 5 as "5.0"). Defaults to the decimals in `value`. */
  decimals?: number;
  /** Seconds. */
  duration?: number;
  className?: string;
};

/**
 * Shows the final number by default (server-rendered, correct without JavaScript).
 * When scrolled into view it counts up from 0 to the number, once.
 * With reduced motion (or if the animation can't run) the final number simply stays.
 * Uses Indian digit grouping (8,000).
 */
export function CountUp({ value, decimals: fixedDecimals, duration = 1.4, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -80px 0px" });
  const reduce = useReducedMotion();
  const staticMode = useStaticMode(); // ?static=1: keep the final number
  const decimals = fixedDecimals ?? (String(value).split(".")[1] ?? "").length;
  const final = value.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  useEffect(() => {
    const el = ref.current;
    if (!inView || !el || reduce || staticMode) return;
    const show = (n: number) => {
      el.textContent = n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    };
    let controls: ReturnType<typeof animate> | undefined;
    try {
      show(0);
      controls = animate(0, value, { duration, ease: EASE, onUpdate: show, onComplete: () => show(value) });
    } catch {
      show(value);
    }
    // If the animation is interrupted, never leave a partial number behind
    return () => {
      controls?.stop();
      show(value);
    };
  }, [inView, reduce, staticMode, value, duration, decimals]);

  return (
    // The invisible final number reserves the width, so the text doesn't jiggle while counting
    <span className={`inline-grid ${className ?? ""}`}>
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {final}
      </span>
      <span ref={ref} className="col-start-1 row-start-1 justify-self-end">
        {final}
      </span>
    </span>
  );
}
