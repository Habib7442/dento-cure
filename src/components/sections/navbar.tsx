"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useLenis } from "lenis/react";
import { ArrowUpRight, Menu, MessageCircle, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ToothIcon } from "@/components/shared/tooth-icon";
import { EASE } from "@/components/motion";
import { useSite } from "@/components/providers/site-content";
import { pageHref } from "@/lib/links";
import { cn } from "@/lib/utils";


/** Scroll distance (px) after which the navbar turns into the floating white pill. */
const COMPACT_AFTER = 80;
/** Below this scroll position the navbar never hides. */
const HIDE_AFTER = 400;
/** Pixels per frame that count as "scrolling down fast". */
const FAST_SCROLL = 10;

export function Navbar() {
  const { nav } = useSite().ui;
  // Other pages (e.g. /gallery) have no dark hero behind the navbar, so it is always the white pill there
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const compact = scrolled || !onHome;
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string>(nav.links[0].href);
  const { scrollY } = useScroll();

  // The active link is the last section whose top has passed ~35% of the screen.
  const updateActive = useCallback(() => {
    const line = window.innerHeight * 0.35;
    let current: string = nav.links[0].href;
    for (const link of nav.links) {
      if (!link.href.startsWith("#")) continue; // page links (e.g. /gallery) aren't sections
      const section = document.getElementById(link.href.slice(1));
      if (section && section.getBoundingClientRect().top <= line) current = link.href;
    }
    setActive(current);
  }, [nav.links]);

  // Sync once on load (e.g. after a refresh halfway down the page)
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setScrolled(window.scrollY > COMPACT_AFTER);
      updateActive();
    });
    return () => cancelAnimationFrame(frame);
  }, [updateActive]);

  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - (scrollY.getPrevious() ?? y);
    setScrolled(y > COMPACT_AFTER);
    if (y < HIDE_AFTER || delta < -2) setHidden(false);
    else if (delta > FAST_SCROLL) setHidden(true);
    updateActive();
  });

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        hidden && "-translate-y-[140%]",
      )}
    >
      <div
        className={cn(
          "transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          compact ? "px-3 pt-3" : "px-2 pt-2 md:px-3 md:pt-3",
        )}
      >
        <div
          className={cn(
            "mx-auto grid grid-cols-[1fr_auto] items-center gap-4 rounded-full border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:grid-cols-[1fr_auto_1fr]",
            compact
              ? "max-w-[960px] border-midnight/5 bg-white/85 py-2 pr-2 pl-4 shadow-[0_10px_40px_-12px_rgb(10_27_61/0.25)] backdrop-blur-xl"
              : "max-w-full border-transparent bg-transparent px-4 py-4 sm:px-6 md:px-10 md:py-6 lg:px-12",
          )}
        >
          <Logo light={!compact} onHome={onHome} />

          {/* Desktop links */}
          <nav aria-label={nav.aria.mainNav} className="hidden lg:block">
            <ul
              className={cn(
                "flex items-center gap-0.5 rounded-full border p-1.5 transition-colors duration-500",
                compact
                  ? "border-transparent bg-transparent"
                  : "border-white/20 bg-white/10 backdrop-blur-md",
              )}
            >
              {nav.links.map((link) => {
                // Home: the section in view. Other pages: the link to that page (e.g. Gallery on /gallery)
                const isActive = onHome ? active === link.href : link.href === pathname;
                return (
                  <li key={link.href}>
                    <a
                      href={pageHref(link.href, onHome)}
                      onClick={() => setActive(link.href)}
                      aria-current={isActive ? (onHome ? "location" : "page") : undefined}
                      className={cn(
                        "focus-ring relative block rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300",
                        isActive
                          ? compact
                            ? "text-white"
                            : "text-midnight"
                          : compact
                            ? "text-midnight/70 hover:text-midnight"
                            : "text-white/80 hover:text-white",
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-pill"
                          aria-hidden
                          className={cn(
                            "absolute inset-0 rounded-full transition-colors duration-500",
                            compact ? "bg-midnight" : "bg-white",
                          )}
                          transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                        />
                      )}
                      <span className="relative">{link.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2 justify-self-end">
            <Button asChild variant="lime" className="focus-ring hidden h-11 px-6 font-semibold sm:inline-flex">
              <a href={pageHref(nav.cta.href, onHome)}>{nav.cta.label}</a>
            </Button>
            <MobileMenu compact={compact} onHome={onHome} />
          </div>
        </div>
      </div>
    </header>
  );
}

function Logo({ light, onHome }: { light: boolean; onHome: boolean }) {
  const { ui, shortName } = useSite();
  const { nav } = ui;
  return (
    <a
      href={onHome ? "#home" : "/"}
      aria-label={nav.aria.home}
      className="focus-ring flex w-fit items-center gap-2.5 justify-self-start rounded-full"
    >
      <span className="grid size-9 place-items-center rounded-full bg-lime text-midnight">
        <ToothIcon className="size-5" />
      </span>
      <span
        className={cn(
          "font-heading text-xl font-semibold tracking-tight transition-colors duration-500",
          light ? "text-white" : "text-midnight",
        )}
      >
        {shortName}
      </span>
    </a>
  );
}

function MobileMenu({ compact, onHome }: { compact: boolean; onHome: boolean }) {
  const { ui, contact, shortName } = useSite();
  const { nav } = ui;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const pendingHref = useRef<string | null>(null);

  // Close the sheet first, then scroll once it has fully closed (page scroll is locked while open).
  // Links to another page (e.g. /gallery, or /#about from /gallery) just navigate.
  function goTo(event: React.MouseEvent<HTMLAnchorElement>) {
    const href = event.currentTarget.getAttribute("href");
    if (!href?.startsWith("#")) return;
    event.preventDefault();
    pendingHref.current = href;
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={nav.aria.openMenu}
          className={cn(
            "focus-ring grid size-11 place-items-center rounded-full border transition-colors duration-500 lg:hidden",
            compact
              ? "border-transparent bg-midnight text-white"
              : "border-white/25 bg-white/10 text-white backdrop-blur-md",
          )}
        >
          <Menu className="size-5" />
        </button>
      </SheetTrigger>

      <SheetContent
        side="right"
        showCloseButton={false}
        data-lenis-prevent
        className="w-full max-w-sm gap-0 border-none bg-midnight p-0 text-white sm:max-w-sm"
        onCloseAutoFocus={() => {
          const href = pendingHref.current;
          if (!href) return;
          pendingHref.current = null;
          lenis?.scrollTo(href);
        }}
      >
        <div className="flex h-full flex-col overflow-y-auto px-6 pt-5 pb-8">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-lime text-midnight">
                <ToothIcon className="size-5" />
              </span>
              <span className="font-heading text-xl font-semibold tracking-tight">{shortName}</span>
            </span>
            <SheetTitle className="sr-only">{nav.aria.menuTitle}</SheetTitle>
            <SheetClose asChild>
              <button
                type="button"
                aria-label={nav.aria.closeMenu}
                className="focus-ring grid size-11 place-items-center rounded-full border border-white/20 bg-white/10"
              >
                <X className="size-5" />
              </button>
            </SheetClose>
          </div>

          <nav aria-label={nav.aria.mainNav} className="mt-10">
            <ul className="flex flex-col">
              {nav.links.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={reduce ? { duration: 0 } : { duration: 0.45, delay: 0.08 + i * 0.05, ease: EASE }}
                >
                  <a
                    href={pageHref(link.href, onHome)}
                    onClick={goTo}
                    aria-current={!onHome && link.href === pathname ? "page" : undefined}
                    className="focus-ring group flex items-center justify-between rounded-2xl border-b border-white/10 py-4 font-heading text-3xl font-medium tracking-tight text-white transition-colors hover:text-lime"
                  >
                    {link.label}
                    <ArrowUpRight
                      aria-hidden
                      className="size-6 text-white/40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-lime"
                    />
                  </a>
                </motion.li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto flex flex-col gap-3 pt-10">
            <Button asChild variant="lime" className="focus-ring h-14 text-base font-semibold">
              <a href={pageHref(nav.cta.href, onHome)} onClick={goTo}>
                {nav.cta.label}
              </a>
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <a
                href={contact.phoneLink}
                aria-label={nav.aria.call}
                className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 text-sm font-medium transition-colors hover:bg-white/20"
              >
                <Phone aria-hidden className="size-4" />
                {nav.callLabel}
              </a>
              <a
                href={contact.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={nav.aria.whatsapp}
                className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 text-sm font-medium transition-colors hover:bg-white/20"
              >
                <MessageCircle aria-hidden className="size-4" />
                {nav.whatsappLabel}
              </a>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
