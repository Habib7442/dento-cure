"use client";

import { useEffect } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { MotionConfig } from "motion/react";
// Side effect: turns on screenshot mode for ?static=1 (instant animations)
import "@/lib/static-mode";

/**
 * Smooth scrolling for the whole site (Lenis).
 * - `lerp` controls the feel: lower = softer/slower, higher = snappier.
 * - Anchor links like <a href="#services"> scroll smoothly and stop
 *   below the sticky navbar (offset = --nav-height in globals.css).
 *   The address bar stays clean (no "#services" added).
 * - Turns itself off for users with "reduce motion" enabled.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }}>
      <MotionConfig reducedMotion="user">
        <AnchorLinks />
        {children}
      </MotionConfig>
    </ReactLenis>
  );
}

function AnchorLinks() {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!link) return;

      const url = new URL(link.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;

      const hash = decodeURIComponent(url.hash);
      const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (hash.length > 1 && !target) return;

      event.preventDefault();
      // Lenis subtracts the html scroll-padding-top (navbar height) automatically.
      lenis?.scrollTo(target ?? 0);
    }

    // Opened with an old link like /#faq: go to that section, then drop the "#faq" from the address bar
    if (window.location.hash) {
      const raw = window.location.hash.slice(1);
      let id = raw;
      try {
        id = decodeURIComponent(raw);
      } catch {
        // Malformed escape like "#%E0": use the fragment as it is
      }
      const target = document.getElementById(id);
      if (target) lenis.scrollTo(target, { immediate: true });
      removeHash();
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [lenis]);

  return null;
}

/** Removes the #fragment from the address bar (keeps the path and ?query), without scrolling. */
export function removeHash() {
  if (!window.location.hash) return;
  history.replaceState(history.state, "", window.location.pathname + window.location.search);
}
