"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SiteImage } from "@/components/shared/site-image";
import { fillText } from "@/content/ui";
import type { SiteContent } from "@/lib/sanity/content";
import { cn } from "@/lib/utils";

type Gallery = NonNullable<SiteContent["gallery"]>;

/**
 * Full-screen photo viewer: arrows, counter, close, keyboard (← → Esc), swipe,
 * and a thumbnail strip on larger screens. Radix Dialog handles focus trapping,
 * Esc, scroll lock and returning focus to the tile that opened it.
 */
export default function GalleryLightbox({
  photos,
  labels,
  startIndex,
  onClose,
}: {
  photos: Gallery["photos"];
  labels: Gallery["lightbox"];
  startIndex: number;
  onClose: () => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const total = photos.length;
  const go = (step: number) => setIndex((i) => (i + step + total) % total);
  const photo = photos[index];

  // Keep the active thumbnail in view
  const thumbsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const thumb = thumbsRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    thumb?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  // Swipe left/right (touch or pen)
  const start = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") start.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  };

  const counter = `${index + 1} / ${total}`;

  return (
    <DialogPrimitive.Root open onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-midnight data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          data-lenis-prevent
          aria-describedby={undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          className="fixed inset-0 z-[101] flex flex-col text-white outline-none"
        >
          <DialogPrimitive.Title className="sr-only">{labels.label}</DialogPrimitive.Title>

          {/* ---------- Top bar: counter + close ---------- */}
          <div className="flex items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5">
            <p aria-live="polite" className="text-sm font-medium tracking-wide text-white/80 tabular-nums">
              {counter}
            </p>
            <DialogPrimitive.Close
              aria-label={labels.close}
              className="focus-ring flex size-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
            >
              <X aria-hidden className="size-5" />
            </DialogPrimitive.Close>
          </div>

          {/* ---------- Photo + arrows ---------- */}
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-2 py-4 sm:px-20"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            style={{ touchAction: "pan-y" }}
          >
            <figure className="relative h-full w-full max-w-5xl">
              <SiteImage
                key={photo.id}
                image={photo.image}
                sizes="(min-width: 1024px) 1024px, 100vw"
                transparent
                priority
                className="absolute inset-0"
                imageClassName="object-contain"
              />
              {photo.caption && (
                <figcaption className="absolute inset-x-0 bottom-0 text-center text-sm text-white/80">{photo.caption}</figcaption>
              )}
            </figure>

            <ArrowButton side="left" label={labels.previous} onClick={() => go(-1)} />
            <ArrowButton side="right" label={labels.next} onClick={() => go(1)} />
          </div>

          {/* ---------- Thumbnails (md+) ---------- */}
          <div
            ref={thumbsRef}
            className="hidden gap-2 overflow-x-auto px-6 pt-1 pb-5 [scrollbar-width:none] md:flex md:justify-center-safe [&::-webkit-scrollbar]:hidden"
          >
            {photos.map((p, i) => (
              <button
                key={p.id}
                type="button"
                data-index={i}
                onClick={() => setIndex(i)}
                aria-label={fillText(labels.thumbnail, { n: String(i + 1) })}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "focus-ring relative h-14 w-20 shrink-0 overflow-hidden rounded-[10px] transition-opacity",
                  i === index ? "opacity-100 ring-2 ring-lime" : "opacity-50 hover:opacity-80",
                )}
              >
                <SiteImage image={p.image} alt="" sizes="80px" className="absolute inset-0" />
              </button>
            ))}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function ArrowButton({ side, label, onClick }: { side: "left" | "right"; label: string; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "focus-ring absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm transition-colors hover:bg-white/20 sm:size-12",
        side === "left" ? "left-2 sm:left-5" : "right-2 sm:right-5",
      )}
    >
      <Icon aria-hidden className="size-6" />
    </button>
  );
}
