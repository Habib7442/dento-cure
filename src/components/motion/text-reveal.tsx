"use client";

import { Fragment } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { parseLines, plainText, type HeadingWord } from "@/lib/accent";
import { cn } from "@/lib/utils";
import { EASE, VIEWPORT } from "./ease";

type TextRevealProps = {
  /**
   * Heading text. Wrap words in *asterisks* for the italic accent font,
   * and use | for a line break: "Smile without | the *fear*".
   */
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  /** Optional id, e.g. for aria-labelledby on the section. */
  id?: string;
  className?: string;
  /** Extra classes for the *accent* words, e.g. "text-lime". */
  accentClassName?: string;
  delay?: number;
  /** Animate right away on page load instead of when scrolled into view. */
  immediate?: boolean;
};

/**
 * Heading whose words appear one by one when scrolled into view.
 * The last two words of each line stay together, so one word is never left alone on a line.
 */
export function TextReveal({
  text,
  as = "h2",
  id,
  className,
  accentClassName,
  delay = 0,
  immediate = false,
}: TextRevealProps) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const lines = parseLines(text);
  const multiline = lines.length > 1;

  const wordVariants: Variants = {
    hidden: { y: reduce ? 0 : "100%", opacity: 0 },
    show: { y: 0, opacity: 1, transition: reduce ? { duration: 0 } : { duration: 0.55, ease: EASE } },
  };

  const renderWord = (word: HeadingWord) => (
    <span aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
      <motion.span className="inline-block" variants={wordVariants}>
        <span className={cn(word.accent && cn("pr-[0.06em] font-accent font-normal italic", accentClassName))}>
          {word.text}
        </span>
        {word.suffix}
      </motion.span>
    </span>
  );

  return (
    <Tag
      id={id}
      className={cn("text-balance", className)}
      aria-label={plainText(text)}
      initial="hidden"
      {...(immediate ? { animate: "show" } : { whileInView: "show", viewport: VIEWPORT })}
      variants={{
        hidden: {},
        show: { transition: reduce ? {} : { staggerChildren: 0.07, delayChildren: delay } },
      }}
    >
      {lines.map((line, l) => {
        const split = Math.max(0, line.length - 2);
        const head = line.slice(0, split);
        const tail = line.slice(split);
        return (
          <span key={l} className={multiline ? "block" : undefined}>
            {head.map((word, i) => (
              <Fragment key={i}>
                {renderWord(word)}{" "}
              </Fragment>
            ))}
            <span className="whitespace-nowrap">
              {tail.map((word, i) => (
                <Fragment key={i}>
                  {renderWord(word)}
                  {i < tail.length - 1 && " "}
                </Fragment>
              ))}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
