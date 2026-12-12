"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { DURATION, EASE, VIEWPORT } from "./ease";

type StaggerProps = {
  children: React.ReactNode;
  className?: string;
  /** Seconds between each child. */
  gap?: number;
  delay?: number;
  /** Render as a list (<ul>) instead of a <div>. */
  as?: "div" | "ul" | "ol";
};

/**
 * Children appear one after another when scrolled into view.
 * Wrap each child in <StaggerItem> (use as="li" inside a list).
 *
 * <Stagger as="ul" className="grid gap-4">
 *   <StaggerItem as="li">...</StaggerItem>
 *   <StaggerItem as="li">...</StaggerItem>
 * </Stagger>
 */
export function Stagger({ children, className, gap = 0.08, delay = 0, as = "div" }: StaggerProps) {
  const reduce = useReducedMotion();
  const Tag = motion[as];

  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{
        hidden: {},
        show: { transition: reduce ? {} : { staggerChildren: gap, delayChildren: delay } },
      }}
    >
      {children}
    </Tag>
  );
}

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION, ease: EASE } },
};

const itemReduced: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0 } },
};

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "li";
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];

  return (
    <Tag className={className} variants={reduce ? itemReduced : item}>
      {children}
    </Tag>
  );
}
