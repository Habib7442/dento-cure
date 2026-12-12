"use client";

import { useSyncExternalStore } from "react";
import { MotionGlobalConfig } from "motion/react";

/**
 * Screenshot mode: open the page with `?static=1` to skip every scroll and entrance animation,
 * so all sections, numbers and images show in their final state right away
 * (for clean full-page screenshots). Normal visitors are not affected.
 */
export function isStaticMode() {
  return typeof window !== "undefined" && new URLSearchParams(window.location.search).get("static") === "1";
}

/** Hydration-safe check: false on the server and during hydration, then the real value. */
export function useStaticMode() {
  return useSyncExternalStore(noopSubscribe, isStaticMode, () => false);
}

function noopSubscribe() {
  return () => {};
}

/**
 * Runs once in the browser, before React hydrates the page:
 * - all motion animations finish instantly (no delays, no tweening),
 * - every "in view" observer reports its element as visible straight away.
 */
if (isStaticMode()) {
  MotionGlobalConfig.skipAnimations = true;

  class AlwaysVisibleObserver implements IntersectionObserver {
    readonly root = null;
    readonly rootMargin = "0px";
    readonly thresholds = [0];
    readonly scrollMargin = "0px";
    private callback: IntersectionObserverCallback;
    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback;
    }
    observe(target: Element) {
      queueMicrotask(() => {
        const rect = target.getBoundingClientRect();
        const entry = {
          target,
          isIntersecting: true,
          intersectionRatio: 1,
          boundingClientRect: rect,
          intersectionRect: rect,
          rootBounds: null,
          time: performance.now(),
        } as IntersectionObserverEntry;
        this.callback([entry], this);
      });
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  window.IntersectionObserver = AlwaysVisibleObserver;
}
