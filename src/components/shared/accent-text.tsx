import { Fragment } from "react";
import { parseLines, type HeadingWord } from "@/lib/accent";

/**
 * Renders heading text, showing *starred* words in the italic accent font
 * and breaking lines at each |. The last two words of a line never split,
 * so a single word is never left alone on a line.
 * Use inside any heading when you don't need the word-by-word animation.
 */
export function AccentText({ text }: { text: string }) {
  const lines = parseLines(text);

  return lines.map((line, l) => {
    const head = line.length > 2 ? line.slice(0, -2) : [];
    const tail = line.length > 2 ? line.slice(-2) : line;
    return (
      <Fragment key={l}>
        {head.map((word, i) => (
          <Fragment key={i}>
            <Word word={word} />{" "}
          </Fragment>
        ))}
        <span className="whitespace-nowrap">
          {tail.map((word, i) => (
            <Fragment key={i}>
              <Word word={word} />
              {i < tail.length - 1 && " "}
            </Fragment>
          ))}
        </span>
        {l < lines.length - 1 && <br />}
      </Fragment>
    );
  });
}

function Word({ word }: { word: HeadingWord }) {
  return word.accent ? (
    <>
      <em className="font-accent font-normal italic">{word.text}</em>
      {word.suffix}
    </>
  ) : (
    <>{word.text}</>
  );
}
