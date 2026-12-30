"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView, useMotionValue } from "motion/react";
import { ArrowLeft, ArrowRight, ExternalLink, Quote, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountUp, EASE, FadeUp, TextReveal, VIEWPORT } from "@/components/motion";
import { SiteImage } from "@/components/shared/site-image";
import { useSite } from "@/components/providers/site-content";
import type { SiteContent } from "@/lib/sanity/content";
import { useMediaQuery } from "@/hooks/use-media-query";
import { initials } from "@/lib/initials";
import { useStaticMode } from "@/lib/static-mode";
import { cn } from "@/lib/utils";

type TestimonialsContent = NonNullable<SiteContent["testimonials"]>;
type Review = TestimonialsContent["items"][number];

const AUTOPLAY_SECONDS = 6;
const pad = (n: number) => String(n).padStart(2, "0");

export function Testimonials() {
  const { testimonials } = useSite();
  if (!testimonials) return null;
  return <TestimonialsSection testimonials={testimonials} />;
}

function TestimonialsSection({ testimonials }: { testimonials: TestimonialsContent }) {
  const { summary, labels, items } = testimonials;
  // Hydration-safe reduced-motion check (no autoplay, instant changes)
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  // Screenshot mode (?static=1): no autoplay, the first review stays put
  const staticMode = useStaticMode();

  const [index, setIndex] = useState(0);
  // Screen readers announce the quote only after a manual change, not on every autoplay tick
  const [announce, setAnnounce] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  // Autoplay only while the carousel is on screen
  const carouselRef = useRef<HTMLDivElement>(null);
  const inView = useInView(carouselRef, { amount: 0.3 });

  const progress = useMotionValue(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const running = !reduce && !staticMode && inView && !hovered && !focused && !tabHidden;

  function goTo(next: number, manual = true) {
    const n = (next + items.length) % items.length;
    setAnnounce(manual);
    setIndex(n);
    progress.set(0);
  }

  // Pause while the tab is hidden
  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Autoplay timer: fills the progress bar, then moves to the next review.
  // Pausing keeps the bar where it is; resuming continues from there.
  useEffect(() => {
    if (!running) return;
    const remaining = (1 - progress.get()) * AUTOPLAY_SECONDS;
    const controls = animate(progress, 1, {
      duration: remaining,
      ease: "linear",
      onComplete: () => {
        setAnnounce(false);
        setIndex((i) => (i + 1) % items.length);
        progress.set(0);
      },
    });
    return () => controls.stop();
  }, [running, index, progress, items.length]);

  // Touch swipe (horizontal only; vertical swipes still scroll the page)
  function onPointerDown(e: React.PointerEvent) {
    if (e.pointerType !== "touch") return;
    swipeStart.current = { x: e.clientX, y: e.clientY };
  }
  function onPointerUp(e: React.PointerEvent) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(index + (dx < 0 ? 1 : -1));
  }

  const review = items[index];

  return (
    <section id="testimonials" aria-labelledby="testimonials-heading" className="p-2 md:p-3">
      <div className="relative isolate overflow-hidden rounded-[24px] bg-midnight px-5 py-14 md:rounded-[32px] md:px-10 md:py-24 lg:px-16">
        {/* Soft glows: blue top right, lime bottom left */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-48 -right-40 -z-10 size-[620px] rounded-full bg-blue opacity-15 blur-[120px]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-56 -left-48 -z-10 size-[560px] rounded-full bg-lime opacity-10 blur-[120px]"
        />

        <div className="mx-auto max-w-6xl">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,35fr)_minmax(0,65fr)] lg:items-center lg:gap-16">
            {/* ---------- Left: summary ---------- */}
            <div>
              <FadeUp y={16}>
                <p className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-softblue uppercase">
                  <span aria-hidden className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30" />
                  {testimonials.eyebrow}
                </p>
              </FadeUp>
              <TextReveal
                as="h2"
                id="testimonials-heading"
                text={testimonials.title}
                delay={0.05}
                className="mt-4 text-[34px] leading-[1.05] font-medium tracking-[-0.03em] text-white md:text-[44px] lg:text-[48px]"
                accentClassName="text-[1.04em] text-lime"
              />

              <FadeUp delay={0.2} y={16}>
                <div className="mt-8 md:mt-10">
                  <div className="flex items-center gap-4">
                    <CountUp
                      value={summary.rating}
                      decimals={1}
                      className="font-heading text-[48px] leading-none font-medium tracking-[-0.03em] text-white md:text-[64px]"
                    />
                    <Stars className="size-5" label={`${summary.rating.toFixed(1)} out of 5`} />
                  </div>
                  <p className="mt-3 flex items-center gap-2 text-[15px] text-white/70">
                    <GoogleMark className="size-4 shrink-0" />
                    {summary.countLabel.replace("{count}", summary.count.toLocaleString("en-IN"))}
                  </p>
                </div>
              </FadeUp>

              <FadeUp delay={0.3} y={16}>
                <Button
                  asChild
                  variant="outline"
                  className="focus-ring mt-8 h-[52px] w-full gap-2.5 border-white/80 bg-transparent px-6 text-base font-semibold text-white hover:bg-white hover:text-midnight md:w-auto"
                >
                  <a href={summary.link} target="_blank" rel="noopener noreferrer">
                    {summary.linkLabel}
                    <ExternalLink aria-hidden className="size-4" />
                  </a>
                </Button>
              </FadeUp>
            </div>

            {/* ---------- Right: featured review carousel ---------- */}
            <motion.div
              role="region"
              aria-roledescription="carousel"
              aria-label={labels.carousel}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              ref={carouselRef}
              transition={reduce ? { duration: 0 } : { duration: 0.8, delay: 0.35, ease: EASE }}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onFocus={() => setFocused(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
              }}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => (swipeStart.current = null)}
              className="touch-pan-y lg:self-center"
            >
              <Quote aria-hidden className="size-10 fill-lime text-lime md:size-12" />

              {/* All quotes are stacked in one cell (invisible) to reserve the tallest height: no jumping */}
              <div className="mt-6 grid" aria-live={announce ? "polite" : "off"} aria-atomic="true">
                {items.map((r) => (
                  <ReviewBody key={r.name} review={r} className="invisible col-start-1 row-start-1" hidden />
                ))}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={index}
                    className="col-start-1 row-start-1"
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -8 }}
                    transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                  >
                    <ReviewBody review={review} />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Controls: arrows, counter, avatars (right end) — then the timer bar.
                  Mobile: arrows + counter, timer bar, then avatars on their own row. */}
              <div className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-6">
                <button
                  type="button"
                  onClick={() => goTo(index - 1)}
                  aria-label={labels.previous}
                  className="focus-ring grid size-12 place-items-center rounded-full border border-white/40 text-white transition-colors hover:bg-white/10"
                >
                  <ArrowLeft aria-hidden className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(index + 1)}
                  aria-label={labels.next}
                  className="focus-ring grid size-12 place-items-center rounded-full bg-lime text-midnight transition-transform hover:scale-105"
                >
                  <ArrowRight aria-hidden className="size-5" />
                </button>
                <p className="ml-auto text-sm font-medium tracking-wide text-white/60 md:ml-4">
                  {pad(index + 1)} / {pad(items.length)}
                </p>

                {/* Avatar strip */}
                <div className="-m-1 basis-full overflow-x-auto p-1 max-md:order-last md:ml-auto md:basis-auto">
                  <ul className="flex w-max -space-x-2">
                    {items.map((r, i) => (
                      <li key={r.name} className={cn("relative", i === index && "z-10")}>
                        <button
                          type="button"
                          onClick={() => goTo(i)}
                          aria-label={labels.showReview.replace("{person}", r.name)}
                          aria-current={i === index ? "true" : undefined}
                          className={cn(
                            "focus-ring block rounded-full border-2 border-midnight transition-[opacity,box-shadow] duration-300",
                            i === index ? "opacity-100 ring-2 ring-lime" : "opacity-50 hover:opacity-80",
                          )}
                        >
                          <Avatar review={r} size="size-10" textSize="text-xs" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Autoplay timer, directly under the controls (quote width, max ~520px) */}
                {!reduce && (
                  <div aria-hidden className="basis-full">
                    <div className="h-0.5 max-w-[520px] overflow-hidden rounded-full bg-white/15">
                      <motion.div className="h-full origin-left bg-lime" style={{ scaleX: progress }} />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}

/** Quote + person row for one review */
function ReviewBody({ review, className, hidden }: { review: Review; className?: string; hidden?: boolean }) {
  return (
    <figure className={className} aria-hidden={hidden || undefined}>
      <blockquote className="font-accent text-[22px] leading-[1.3] text-white italic md:text-[28px] lg:line-clamp-4 lg:text-[32px]">
        <p>“{review.quote}”</p>
      </blockquote>
      <figcaption className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
        <Avatar review={review} size="size-[52px]" textSize="text-sm" />
        <div className="flex flex-col gap-1.5">
          <cite className="text-[17px] font-medium text-white not-italic">{review.name}</cite>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-softblue/15 px-2.5 py-0.5 text-xs font-medium text-softblue">
              {review.treatment}
            </span>
            <Stars className="size-3.5" label={`${review.rating} out of 5`} count={review.rating} />
          </div>
        </div>
      </figcaption>
    </figure>
  );
}

/** Round photo, or initials on a soft blue circle */
function Avatar({ review, size, textSize }: { review: Review; size: string; textSize: string }) {
  const fallback = <span className={cn("font-semibold text-midnight", textSize)}>{initials(review.name)}</span>;
  if (!review.photo) {
    return <span className={cn("grid shrink-0 place-items-center rounded-full bg-softblue", size)}>{fallback}</span>;
  }
  return (
    <SiteImage
      image={review.photo}
      alt=""
      sizes="56px"
      className={cn("shrink-0 rounded-full", size)}
      fallback={fallback}
    />
  );
}

function Stars({ className, label, count = 5 }: { className?: string; label: string; count?: number }) {
  return (
    <span role="img" aria-label={label} className="flex items-center gap-0.5">
      {Array.from({ length: count }, (_, i) => (
        <Star key={i} aria-hidden className={cn("fill-lime text-lime", className)} />
      ))}
    </span>
  );
}

/** Simple Google "G" mark */
function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path fill="#4285F4" d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.65Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.29 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4.01-3.1Z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.6 4.59 1.8l3.43-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.28 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75Z" />
    </svg>
  );
}
