"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { ArrowRight, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeUp, Stagger, StaggerItem, TextReveal } from "@/components/motion";
import { useSite } from "@/components/providers/site-content";
import { SiteImage } from "@/components/shared/site-image";
import { fillText } from "@/content/ui";
import type { SiteContent } from "@/lib/sanity/content";
import { cn } from "@/lib/utils";

// The lightbox code loads only when someone opens a photo
const GalleryLightbox = dynamic(() => import("./gallery-lightbox"), { ssr: false });

type GalleryContent = NonNullable<SiteContent["gallery"]>;

/** How many photos the grid / mobile row shows (the rest are in the lightbox) */
const SHOWN = 8;

// Bento layout (md+, 4 columns × 4 rows): every cell filled, no gaps
//  1 1 2 4
//  1 1 3 4
//  5 6 6 7
//  5 8 8 7
const TILES = [
  "md:col-start-1 md:row-start-1 md:col-span-2 md:row-span-2",
  "md:col-start-3 md:row-start-1",
  "md:col-start-3 md:row-start-2",
  "md:col-start-4 md:row-start-1 md:row-span-2",
  "md:col-start-1 md:row-start-3 md:row-span-2",
  "md:col-start-2 md:row-start-3 md:col-span-2",
  "md:col-start-4 md:row-start-3 md:row-span-2",
  "md:col-start-2 md:row-start-4 md:col-span-2",
];
// Roughly how wide each tile shows (for the right image size)
const TILE_SIZES = ["50vw", "25vw", "25vw", "25vw", "25vw", "50vw", "25vw", "50vw"];

export function Gallery() {
  const { gallery } = useSite();
  if (!gallery || !gallery.photos.length) return null;
  return <GallerySection gallery={gallery} />;
}

function GallerySection({ gallery }: { gallery: GalleryContent }) {
  const { photos, lightbox } = gallery;
  const shown = photos.slice(0, SHOWN);
  // Index of the open photo, or null when the lightbox is closed
  const [open, setOpenState] = useState<number | null>(null);
  // The lightbox unmounts on close, so focus is put back on the tile/button that opened it here
  const opener = useRef<HTMLElement | null>(null);
  const setOpen = (index: number | null) => {
    if (index !== null) opener.current = document.activeElement as HTMLElement | null;
    setOpenState(index);
    if (index === null) requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  };
  const openLabel = (n: number) => fillText(lightbox.open, { n: String(n), total: String(photos.length) });
  // The full bento needs 8 photos; with fewer, a simple even grid is used
  const bento = shown.length === SHOWN;

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="pt-16 pb-16 md:pt-[120px] md:pb-[120px] [#doctors+&]:pt-0 md:[#doctors+&]:pt-0"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* ---------- Header ---------- */}
        <div className="mx-auto max-w-2xl text-center">
          <FadeUp y={16}>
            <p className="flex items-center justify-center gap-2 text-[13px] font-semibold tracking-[0.14em] text-blue uppercase">
              <span aria-hidden className="size-1.5 rounded-full bg-lime ring-2 ring-lime/30" />
              {gallery.eyebrow}
            </p>
          </FadeUp>
          <TextReveal
            as="h2"
            id="gallery-heading"
            text={gallery.title}
            delay={0.05}
            className="mt-4 text-[34px] leading-[1.05] font-medium tracking-[-0.03em] text-midnight md:text-[44px] lg:text-[48px]"
            accentClassName="text-[1.04em] text-blue"
          />
          {gallery.text && (
            <FadeUp delay={0.2} y={16}>
              <p className="mx-auto mt-5 max-w-[560px] text-base leading-relaxed text-body md:text-[17px]">{gallery.text}</p>
            </FadeUp>
          )}
        </div>

        {/* ---------- Mobile: swipeable row (80% wide cards, 4:5) ---------- */}
        <Stagger
          as="ul"
          gap={0.06}
          className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 md:hidden [&::-webkit-scrollbar]:hidden"
        >
          {shown.map((photo, i) => (
            <StaggerItem as="li" key={photo.id} className="w-[80%] shrink-0 snap-start">
              <Tile photo={photo} label={openLabel(i + 1)} sizes="80vw" className="aspect-[4/5]" onOpen={() => setOpen(i)} />
            </StaggerItem>
          ))}
        </Stagger>

        {/* ---------- md+: bento grid ---------- */}
        <Stagger
          as="ul"
          gap={0.06}
          className={cn(
            "mt-14 hidden gap-3 md:grid md:grid-cols-4",
            bento ? "md:grid-rows-[repeat(4,150px)] lg:grid-rows-[repeat(4,180px)]" : "md:auto-rows-[180px]",
          )}
        >
          {shown.map((photo, i) => (
            <StaggerItem as="li" key={photo.id} className={cn("min-h-0", bento && TILES[i])}>
              <Tile
                photo={photo}
                label={openLabel(i + 1)}
                sizes={`(min-width: 768px) ${bento ? TILE_SIZES[i] : "25vw"}, 80vw`}
                className="h-full"
                onOpen={() => setOpen(i)}
              />
            </StaggerItem>
          ))}
        </Stagger>

        <FadeUp delay={0.1} y={16} className="mt-8 flex justify-center md:mt-10">
          <Button
            asChild
            variant="outline"
            className="focus-ring group/all h-[52px] gap-2.5 border-midnight bg-transparent px-6 text-base font-semibold text-midnight hover:bg-midnight hover:text-white"
          >
            <a href={gallery.href}>
              <Images aria-hidden className="size-5" />
              {gallery.viewAll}
              <ArrowRight aria-hidden className="size-4 transition-transform duration-300 group-hover/all:translate-x-1" />
            </a>
          </Button>
        </FadeUp>
      </div>

      {open !== null && (
        <GalleryLightbox photos={photos} labels={lightbox} startIndex={open} onClose={() => setOpen(null)} />
      )}
    </section>
  );
}

function Tile({
  photo,
  label,
  sizes,
  className,
  onOpen,
}: {
  photo: GalleryContent["photos"][number];
  label: string;
  sizes: string;
  className?: string;
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${label}: ${photo.image.alt}`}
      className={cn("focus-ring group/tile relative block w-full overflow-hidden rounded-[20px]", className)}
    >
      <SiteImage
        image={photo.image}
        sizes={sizes}
        className="absolute inset-0 rounded-[20px]"
        imageClassName="transition-transform duration-500 ease-out group-hover/tile:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover/tile:scale-100"
      />
      {/* Soft shade on hover so the tile reads as clickable */}
      <span aria-hidden className="absolute inset-0 rounded-[20px] bg-midnight/0 transition-colors duration-300 group-hover/tile:bg-midnight/10" />
    </button>
  );
}
