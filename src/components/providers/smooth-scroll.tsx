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
      history.pushState(null, "", hash || window.location.pathname);
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [lenis]);

  return null;
}
