"use client";

import { useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  HeartPulse,
  ScanFace,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeUp, Stagger, StaggerItem, TextReveal } from "@/components/motion";
import { useSite } from "@/components/providers/site-content";
import type { SiteContent } from "@/lib/sanity/content";
import { useStaticMode } from "@/lib/static-mode";
import { cn } from "@/lib/utils";

// Icon names chosen in the Studio → lucide icons
const ICONS: Record<string, LucideIcon> = {
  "calendar-check": CalendarCheck,
  "scan-face": ScanFace,
  "clipboard-list": ClipboardList,
  "heart-pulse": HeartPulse,
};

export function Process() {
  const { process } = useSite();
  if (!process || !process.steps.length) return null;
  return <ProcessSection process={process} />;
}

function ProcessSection({ process }: { process: NonNullable<SiteContent["process"]> }) {
  const STEPS = process.steps.length;
  const staticMode = useStaticMode();
  // Hydration-safe (false on the server, updates right after load)
  // Screenshot mode (?static=1) shows the finished state too: full line, all circles reached
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)") || staticMode;
  const listRef = useRef<HTMLDivElement>(null);

  // 0 → 1 while the steps scroll through the viewport (follows scroll both ways, not just once)
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 80%", "end 55%"],
  });

  // How many circles the line has reached (all of them with reduced motion)
  const [reached, setReached] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const count =
      p <= 0 ? 0 : Math.min(STEPS, Math.floor(p * (STEPS - 1) + 0.02) + 1);
    setReached((prev) => (prev === count ? prev : count));
  });
  const active = reduce ? STEPS : reached;

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="bg-white py-16 md:py-[120px]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* ---------- Header ---------- */}
        <div className="mx-auto max-w-2xl text-center">
          <FadeUp y={16}>
            <p className="flex items-center justify-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-blue uppercase">
              <span
                aria-hidden
                className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30"
              />
              {process.eyebrow}
            </p>
          </FadeUp>
          <TextReveal
            as="h2"
            id="process-heading"
            text={process.title}
            delay={0.05}
            className="mt-4 text-[34px] leading-[1.05] font-medium tracking-[-0.03em] text-midnight md:text-[44px] lg:text-[48px]"
            accentClassName="text-[1.04em] text-blue"
          />
          <FadeUp delay={0.2} y={16}>
            <p className="mx-auto mt-5 max-w-[560px] text-base leading-relaxed text-body md:text-[17px]">
              {process.text}
            </p>
          </FadeUp>
        </div>

        {/* ---------- Steps ----------
            Below lg: vertical timeline (line on the left). lg+: four in a row (line across the top). */}
        <div ref={listRef} className="mt-12 md:mt-16">
          <Stagger as="ol" gap={0.12} className="grid auto-rows-fr gap-6 lg:grid-cols-4">
            {process.steps.map((step, i) => {
              const Icon = ICONS[step.icon] ?? CalendarCheck;
              const isActive = i < active;
              return (
                <StaggerItem
                  as="li"
                  key={step.number}
                  className="group/step relative grid grid-cols-[48px_1fr] gap-4 lg:flex lg:flex-col lg:items-center lg:gap-6"
                >
                  {/* Line segment from this circle to the next one */}
                  {i < STEPS - 1 && (
                    <Segment
                      index={i}
                      total={STEPS}
                      progress={scrollYProgress}
                      reduce={reduce}
                    />
                  )}

                  {/* Number circle */}
                  <span
                    aria-hidden
                    className={cn(
                      "relative z-10 grid size-12 place-items-center rounded-full border-2 font-heading text-[15px] font-medium text-midnight transition-[background-color,border-color,box-shadow] duration-500 ease-out lg:size-14 lg:text-base",
                      isActive
                        ? "border-lime bg-lime shadow-[0_0_0_6px_rgb(212_242_90/0.3)]"
                        : "border-softblue bg-white",
                    )}
                  >
                    {step.number}
                  </span>

                  {/* Card */}
                  <div className="rounded-[20px] bg-page p-5 transition-transform duration-300 ease-out group-hover/step:-translate-y-1 md:p-6 lg:w-full lg:flex-1">
                    <span
                      aria-hidden
                      className="grid size-11 place-items-center rounded-full bg-white text-blue transition-colors duration-300 group-hover/step:bg-lime group-hover/step:text-midnight"
                    >
                      <Icon className="size-[22px]" />
                    </span>
                    <h3 className="mt-4 font-heading text-[21px] leading-tight font-medium tracking-[-0.01em] text-midnight">
                      <span className="sr-only">Step {step.number}: </span>
                      {step.title}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-body">
                      {step.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>

        {/* ---------- Bottom strip ---------- */}
        <FadeUp
          delay={0.1}
          y={16}
          className="mt-12 flex justify-center md:mt-16"
        >
          <div className="flex w-full flex-col gap-4 rounded-[20px] bg-midnight p-5 text-white md:w-auto md:flex-row md:items-center md:gap-6 md:rounded-full md:py-3 md:pr-3 md:pl-6">
            <p className="text-base leading-snug md:text-[15px]">
              {process.strip.text}
            </p>
            <Button
              asChild
              variant="lime"
              className="focus-ring group/cta h-[52px] w-full gap-3 px-6 text-base font-semibold hover:bg-lime md:h-12 md:w-auto"
            >
              <a href={process.strip.cta.href}>
                {process.strip.cta.label}
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-1"
                />
              </a>
            </Button>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

/**
 * Base line + blue progress line between circle `index` and the next one.
 * Each segment fills its own share of the overall scroll progress.
 * Vertical (left side) below lg, horizontal (through the circle centres) on lg+.
 */
function Segment({
  index,
  total,
  progress,
  reduce,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const start = index / (total - 1);
  const end = (index + 1) / (total - 1);
  const fill = useTransform(progress, [start, end], [0, 1], { clamp: true });

  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute overflow-hidden bg-softblue",
        // Vertical: from this circle's centre (24px) down to the next circle's centre (list gap 24px + 24px)
        "top-6 -bottom-12 left-[23px] w-0.5",
        // Horizontal: from this column's centre to the next column's centre (column gap 24px)
        "lg:top-[27px] lg:bottom-auto lg:left-1/2 lg:h-0.5 lg:w-[calc(100%+24px)]",
      )}
    >
      {/* Blue progress: grows downwards below lg, rightwards on lg+ */}
      <motion.span className="absolute inset-0 origin-top bg-blue lg:hidden" style={{ scaleY: reduce ? 1 : fill }} />
      <motion.span className="absolute inset-0 hidden origin-left bg-blue lg:block" style={{ scaleX: reduce ? 1 : fill }} />
    </span>
  );
}
