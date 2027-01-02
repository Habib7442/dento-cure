"use client";

import dynamic from "next/dynamic";
import { useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Heart } from "lucide-react";
import { useSite } from "@/components/providers/site-content";
import { SiteImage } from "@/components/shared/site-image";
import { fillText } from "@/content/ui";
import type { SiteContent } from "@/lib/sanity/content";
import { cn } from "@/lib/utils";

// The lightbox code loads only when someone opens a photo
const GalleryLightbox = dynamic(() => import("@/components/sections/gallery-lightbox"), { ssr: false });

type Gallery = NonNullable<SiteContent["gallery"]>;
type Photo = Gallery["all"][number];
type Tab = "all" | Photo["category"];
const TABS: Tab[] = ["all", "smiles", "treatment", "clinic", "team"];

/* ---------- Selected tab lives in the URL (?tab=smiles), so it can be shared ---------- */
const PARAM = "tab";
const EVENT = "gallery-tab-change";
function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}
const getSnapshot = () => new URLSearchParams(window.location.search).get(PARAM);
const getServerSnapshot = () => null;
function setTabParam(tab: Tab) {
  const url = new URL(window.location.href);
  if (tab === "all") url.searchParams.delete(PARAM);
  else url.searchParams.set(PARAM, tab);
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event(EVENT));
}

/** Masonry: each photo goes into the currently shortest column (heights from the image ratio). */
function toColumns(photos: Photo[], count: number) {
  const columns: Photo[][] = Array.from({ length: count }, () => []);
  const heights = new Array(count).fill(0);
  for (const photo of photos) {
    const i = heights.indexOf(Math.min(...heights));
    columns[i].push(photo);
    heights[i] += ratio(photo);
  }
  return columns;
}
/** Height ÷ width. Smiles are always 4:5; other photos keep their shape (within limits). */
const ratio = (photo: Photo) =>
  photo.category === "smiles" ? 5 / 4 : Math.min(1.5, Math.max(0.6, photo.image.height / photo.image.width));

export function GalleryBrowser() {
  const { gallery } = useSite();
  if (!gallery) return null;
  return <Browser gallery={gallery} />;
}

function Browser({ gallery }: { gallery: Gallery }) {
  const { page, lightbox } = gallery;
  const counts = Object.fromEntries(
    TABS.map((t) => [t, t === "all" ? gallery.all.length : gallery.all.filter((p) => p.category === t).length]),
  ) as Record<Tab, number>;
  // Tabs without visible photos are hidden ("All" always shows)
  const tabs = TABS.filter((t) => t === "all" || counts[t] > 0);

  const param = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const tab: Tab = tabs.includes(param as Tab) ? (param as Tab) : "all";
  const photos = tab === "all" ? gallery.all : gallery.all.filter((p) => p.category === tab);
  const showHighlight = (tab === "all" || tab === "smiles") && counts.smiles > 0;

  // Lightbox moves only through the photos of the current tab
  const [open, setOpenState] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const setOpen = (index: number | null) => {
    if (index !== null) opener.current = document.activeElement as HTMLElement | null;
    setOpenState(index);
    if (index === null) requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  };
  const openLabel = (n: number) => fillText(lightbox.open, { n: String(n), total: String(photos.length) });

  return (
    <>
      {/* ---------- Filter tabs ---------- */}
      <div role="group" aria-label={page.tabsLabel} className="mt-10 flex flex-wrap justify-center gap-2 md:mt-12">
        {tabs.map((t) => {
          const active = t === tab;
          return (
            <button
              key={t}
              type="button"
              aria-pressed={active}
              onClick={() => setTabParam(t)}
              className={cn(
                "focus-ring relative inline-flex h-11 items-center gap-2 rounded-full border px-5 text-[15px] font-medium transition-colors duration-300",
                active ? "border-midnight text-white" : "border-midnight/10 bg-white text-midnight hover:border-midnight/30",
              )}
            >
              {active && (
                <motion.span
                  layoutId="gallery-tab-pill"
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-midnight"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                />
              )}
              <span className="relative">{page.tabs[t]}</span>
              <span
                className={cn(
                  "relative rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                  active ? "bg-white/15 text-white" : "bg-page text-body",
                )}
              >
                {counts[t]}
              </span>
            </button>
          );
        })}
      </div>

      {/* ---------- Smiles highlight ---------- */}
      <AnimatePresence initial={false}>
        {showHighlight && (
          <motion.div
            key="highlight"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-8 flex items-center gap-4 rounded-[20px] bg-lime/40 px-5 py-4 md:px-6">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-midnight text-lime">
                <Heart className="size-5" />
              </span>
              <div>
                <p className="font-heading text-lg font-semibold tracking-[-0.02em] text-midnight">{page.highlight.title}</p>
                <p className="text-[15px] leading-snug text-midnight/75">{page.highlight.text}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- Masonry grid: 2 columns below lg, 3 on lg+ (both rendered, CSS picks one, so no layout jump) ---------- */}
      <div className="mt-8">
        <Masonry id="m2" count={2} photos={photos} className="lg:hidden" sizes="50vw" label={openLabel} onOpen={setOpen} />
        <Masonry id="m3" count={3} photos={photos} className="hidden lg:flex" sizes="(min-width: 1280px) 384px, 33vw" label={openLabel} onOpen={setOpen} />
      </div>

      {open !== null && (
        <GalleryLightbox photos={photos} labels={lightbox} startIndex={open} onClose={() => setOpen(null)} />
      )}
    </>
  );
}

function Masonry({
  id,
  count,
  photos,
  className,
  sizes,
  label,
  onOpen,
}: {
  id: string;
  count: number;
  photos: Photo[];
  className: string;
  sizes: string;
  label: (n: number) => string;
  onOpen: (index: number) => void;
}) {
  const columns = toColumns(photos, count);
  return (
    <LayoutGroup id={id}>
      <div className={cn("flex items-start gap-3", className)}>
        {columns.map((column, c) => (
          <ul key={c} className="flex min-w-0 flex-1 flex-col gap-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {column.map((photo) => {
                const index = photos.indexOf(photo);
                return (
                  <motion.li
                    key={photo.id}
                    layoutId={`${id}-${photo.id}`}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <button
                      type="button"
                      onClick={() => onOpen(index)}
                      aria-label={`${label(index + 1)}: ${photo.image.alt}`}
                      className="focus-ring group/tile relative block w-full overflow-hidden rounded-[20px]"
                      style={{ aspectRatio: `1 / ${ratio(photo)}` }}
                    >
                      <SiteImage
                        image={photo.image}
                        sizes={sizes}
                        className="absolute inset-0 rounded-[20px]"
                        imageClassName="transition-transform duration-500 ease-out group-hover/tile:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover/tile:scale-100"
                      />
                      <span
                        aria-hidden
                        className="absolute inset-0 rounded-[20px] bg-midnight/0 transition-colors duration-300 group-hover/tile:bg-midnight/10"
                      />
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        ))}
      </div>
    </LayoutGroup>
  );
}
