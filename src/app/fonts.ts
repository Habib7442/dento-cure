import { Newsreader, Onest, Schibsted_Grotesk } from "next/font/google";

/*
 * Site fonts (shared by the site layout and the 404 page). Change here to swap fonts.
 * Only the weights the design uses are loaded:
 * - Headings: medium (500) and semibold (600)
 * - Accent: the italic words in headings and quotes, regular (400) only
 * - Body: regular (400), medium (500) and semibold (600)
 */
export const heading = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-heading",
  display: "swap",
});

export const accent = Newsreader({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  variable: "--font-accent",
  display: "swap",
});

export const body = Onest({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const fontVariables = `${heading.variable} ${accent.variable} ${body.variable}`;
