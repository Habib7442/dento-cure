/**
 * Heading helpers.
 * - Words wrapped in *asterisks* are accent words (italic serif).
 * - A | marks a forced line break.
 * Example: "Smile without | the *fear*"
 */
export type HeadingWord = {
  text: string;
  accent: boolean;
  /** Plain text glued right after an accent word, e.g. the "?" in "*love*?" */
  suffix?: string;
};

function parseWords(text: string): HeadingWord[] {
  const words: HeadingWord[] = [];
  text.split(/(\*[^*]+\*)/g).forEach((part) => {
    if (!part) return;
    const accent = part.startsWith("*") && part.endsWith("*");
    let clean = accent ? part.slice(1, -1) : part;
    // Punctuation directly after an accent word ("*love*?") stays attached to it
    const prev = words[words.length - 1];
    if (!accent && prev?.accent && /^\S/.test(clean)) {
      const glued = clean.match(/^\S+/)![0];
      prev.suffix = (prev.suffix ?? "") + glued;
      clean = clean.slice(glued.length);
    }
    clean
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word) => words.push({ text: word, accent }));
  });
  return words;
}

/** Splits heading text into lines (at each |), each line into words. */
export function parseLines(text: string): HeadingWord[][] {
  return text
    .split("|")
    .map((line) => parseWords(line))
    .filter((line) => line.length > 0);
}

/** All words of a heading, ignoring line breaks. */
export function parseAccent(text: string): HeadingWord[] {
  return parseLines(text).flat();
}

/** Heading text without the * and | markers (for alt text, SEO, aria-labels). */
export function plainText(text: string) {
  return text.replace(/\*/g, "").replace(/\s*\|\s*/g, " ").trim();
}
