"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from "motion/react";
import { ArrowRight, CalendarDays, Clock, MoveHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE, FadeUp, TextReveal, VIEWPORT } from "@/components/motion";
import { SiteImage } from "@/components/shared/site-image";
import { useSite } from "@/components/providers/site-content";
import type { SiteContent } from "@/lib/sanity/content";
import { cn } from "@/lib/utils";

type Results = NonNullable<SiteContent["results"]>;
type Case = Results["cases"][number];

const STEP = 5; // % per arrow-key press

export function BeforeAfter() {
  const { results } = useSite();
  const [activeId, setActiveId] = useState<string | null>(null);
  const reduce = useReducedMotion();
  if (!results) return null;
  const active: Case = results.cases.find((c) => c.id === activeId) ?? results.cases[0];

  return (
    <section id="results" aria-labelledby="results-heading" className="pt-14 pb-16 md:pt-[108px] md:pb-[120px]">
      {/*
        Mobile order: intro → slider → chips → button.
        Desktop: 12-column grid; intro + details stacked on the left (5 cols, ~40%),
        slider on the right (7 cols, ~60%) spanning both rows, 64px gap, vertically centred.
      */}
      <div className="mx-auto grid max-w-6xl px-4 sm:px-6 lg:grid-cols-12 lg:grid-rows-[auto_auto] lg:gap-x-16">
        {/* ---------- Intro: eyebrow, heading, paragraph ---------- */}
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:self-end">
          <FadeUp y={16}>
            <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-blue uppercase">
              <span aria-hidden className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30" />
              {results.eyebrow}
            </p>
          </FadeUp>

          <TextReveal
            as="h2"
            id="results-heading"
            text={results.title}
            delay={0.05}
            className="mt-4 text-[36px] leading-[1.05] font-medium tracking-[-0.03em] text-midnight md:text-[44px] lg:text-[52px]"
            accentClassName="text-[1.04em] text-blue"
          />

          <FadeUp delay={0.2} y={16}>
            <p className="mt-5 max-w-[32rem] text-base leading-relaxed text-body md:text-[17px]">{results.text}</p>
          </FadeUp>
        </div>

        {/* ---------- Slider ---------- */}
        <div className="mt-10 w-full lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:ml-auto lg:max-w-[600px] lg:self-center">
          {results.cases.length > 1 && (
            <FadeUp y={12} className="mb-4">
              <div role="tablist" aria-label={results.labels.tabs} className="flex flex-wrap gap-2">
                {results.cases.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={c.id === active.id}
                    onClick={() => setActiveId(c.id)}
                    className={cn(
                      "focus-ring rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                      c.id === active.id
                        ? "border-midnight bg-midnight text-white"
                        : "border-softblue bg-white text-midnight hover:border-blue",
                    )}
                  >
                    {c.title}
                  </button>
                ))}
              </div>
            </FadeUp>
          )}

          <div className="relative">
            {/* Soft blue shape behind, offset to the bottom-right */}
            <div
              aria-hidden
              className="absolute inset-0 translate-x-2 translate-y-2 rounded-[32px] bg-softblue/60 md:translate-x-3 md:translate-y-3"
            />
            <motion.div
              className="relative"
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={VIEWPORT}
              transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE }}
            >
              <CompareSlider cases={results.cases} active={active} labels={results.labels} />
            </motion.div>
          </div>
        </div>

        {/* ---------- Details: chips + button (below the slider on mobile) ---------- */}
        <div className="mt-6 md:mt-7 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-start">
          <FadeUp delay={0.3} y={16}>
            {/* Mobile: one row of three equal chips (wraps only under 340px). Tablet/desktop: one row. */}
            <ul
              className="grid grid-cols-3 gap-2 max-[339px]:flex max-[339px]:flex-wrap md:flex md:flex-nowrap"
              aria-live="polite"
            >
              {/* Fields left empty in the Studio are skipped */}
              {active.treatment && <Chip icon={<Sparkles />}>{active.treatment}</Chip>}
              {active.duration && <Chip icon={<Clock />}>{active.duration}</Chip>}
              {active.visits && <Chip icon={<CalendarDays />}>{active.visits}</Chip>}
            </ul>
          </FadeUp>

          <FadeUp delay={0.4} y={16}>
            <Button
              asChild
              variant="lime"
              className="focus-ring group/cta mt-6 h-[52px] w-full gap-3 px-7 text-base font-semibold hover:bg-lime md:mt-8 md:w-auto"
            >
              <a href={results.cta.href}>
                {results.cta.label}
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-300 ease-out group-hover/cta:translate-x-1"
                />
              </a>
            </Button>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

function Chip({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-full border border-softblue bg-white px-2 py-2 text-[13px] whitespace-nowrap text-midnight max-[339px]:px-3 md:justify-start md:gap-2 md:px-3.5 md:text-sm">
      <span aria-hidden className="text-blue [&_svg]:size-3.5 md:[&_svg]:size-4">
        {icon}
      </span>
      {children}
    </li>
  );
}

function CompareSlider({ cases, active, labels }: { cases: readonly Case[]; active: Case; labels: Results["labels"] }) {
  const activeId = active.id;
  const reduce = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const hint = useRef<AnimationPlaybackControls | null>(null);
  const drag = useRef<{ id: number; type: string; startX: number; moved: boolean } | null>(null);

  // Divider position in % (0 = all "after", 100 = all "before")
  const pos = useMotionValue(50);
  const [valueNow, setValueNow] = useState(50);
  useMotionValueEvent(pos, "change", (v) => setValueNow(Math.round(v)));

  const clip = useMotionTemplate`inset(0 ${useTransform(pos, (v) => 100 - v)}% 0 0)`;
  const left = useTransform(pos, (v) => `${v}%`);
  // Each label fades out as the divider moves fully over it
  const beforeLabelOpacity = useTransform(pos, [6, 22], [0, 1]);
  const afterLabelOpacity = useTransform(pos, [78, 94], [1, 0]);

  // One-time hint: 50% → 30% → 70% → 50% when the slider first scrolls into view
  const inView = useInView(frameRef, { once: true, amount: 0.6 });
  useEffect(() => {
    if (!inView || reduce) return;
    hint.current = animate(pos, [50, 30, 70, 50], {
      duration: 2,
      delay: 0.5,
      ease: "easeInOut",
      times: [0, 0.3, 0.7, 1],
    });
    return () => hint.current?.stop();
  }, [inView, reduce, pos]);

  function stopHint() {
    hint.current?.stop();
    hint.current = null;
  }

  function setFromClientX(clientX: number) {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    pos.set(Math.min(100, Math.max(0, pct)));
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    stopHint();
    drag.current = { id: event.pointerId, type: event.pointerType, startX: event.clientX, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    // Mouse/pen: jump to the click point right away. Touch waits for a horizontal drag or a tap,
    // so a vertical swipe that starts on the image still scrolls the page (touch-action: pan-y).
    if (event.pointerType !== "touch") setFromClientX(event.clientX);
    handleRef.current?.focus({ preventScroll: true });
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    if (Math.abs(event.clientX - d.startX) > 3) d.moved = true;
    setFromClientX(event.clientX);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    if (d.type === "touch" && !d.moved) setFromClientX(event.clientX); // tap
    drag.current = null;
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, number> = {
      ArrowLeft: pos.get() - STEP,
      ArrowDown: pos.get() - STEP,
      ArrowRight: pos.get() + STEP,
      ArrowUp: pos.get() + STEP,
      Home: 0,
      End: 100,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    stopHint();
    pos.set(Math.min(100, Math.max(0, keys[event.key])));
  }

  return (
    <div
      ref={frameRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current = null)}
      className="relative aspect-[4/3] cursor-ew-resize touch-pan-y overflow-hidden rounded-[28px] bg-softblue select-none [&_img]:pointer-events-none"
    >
      {/* One layer per case; the active one is visible (smooth crossfade when switching) */}
      {cases.map((c) => (
        <div
          key={c.id}
          aria-hidden={c.id !== activeId}
          className={cn(
            "absolute inset-0 transition-opacity duration-500 ease-out",
            c.id === activeId ? "opacity-100" : "opacity-0",
          )}
        >
          {/* After: underneath */}
          <SiteImage
            image={c.after}
            sizes="(min-width: 1024px) 600px, (min-width: 640px) 90vw, 100vw"
            className="absolute inset-0"
            imageClassName="object-[center_45%]"
          />
          {/* Before: on top, clipped at the divider */}
          <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
            <SiteImage
              image={c.before}
              sizes="(min-width: 1024px) 600px, (min-width: 640px) 90vw, 100vw"
              className="absolute inset-0"
              imageClassName="object-[center_45%]"
            />
          </motion.div>
          {c.isIllustration && (
            <span className="absolute bottom-4 left-4 rounded-full bg-midnight/50 px-3 py-1 text-xs text-white backdrop-blur-md">
              {labels.illustration}
            </span>
          )}
        </div>
      ))}

      {/* Corner labels */}
      <motion.span
        aria-hidden
        style={{ opacity: beforeLabelOpacity }}
        className="pointer-events-none absolute top-4 left-4 rounded-full bg-midnight/50 px-3 py-1 text-xs text-white backdrop-blur-md"
      >
        {labels.before}
      </motion.span>
      <motion.span
        aria-hidden
        style={{ opacity: afterLabelOpacity }}
        className="pointer-events-none absolute top-4 right-4 rounded-full bg-midnight/50 px-3 py-1 text-xs text-white backdrop-blur-md"
      >
        {active.afterLabel}
      </motion.span>

      {/* Divider line + handle */}
      <motion.div aria-hidden style={{ left }} className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" />
      <motion.div
        ref={handleRef}
        role="slider"
        tabIndex={0}
        aria-label={labels.slider}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={valueNow}
        aria-valuetext={`${labels.before} ${valueNow}%, ${active.afterLabel} ${100 - valueNow}%`}
        onKeyDown={onKeyDown}
        style={{ left }}
        className="focus-ring absolute top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-lime text-midnight shadow-[0_8px_24px_-6px_rgb(10_27_61/0.45)] md:size-[52px]"
      >
        <MoveHorizontal aria-hidden className="size-5" />
      </motion.div>
    </div>
  );
}
