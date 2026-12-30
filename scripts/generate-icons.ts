/**
 * Generates every favicon / app icon from the master SVG (src/app/icon.svg).
 *
 *   npm run icons
 *
 * Each size is rendered straight from the SVG (never by shrinking a big PNG), so small sizes stay crisp.
 */
import { readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const MIDNIGHT = "#0A1B3D";
const root = process.cwd();
const out = (file: string) => path.join(root, file);

/** The master icon placed on a square background at `scale` of the canvas (1 = full size, transparent). */
function variant(master: string, background?: string, scale = 1) {
  const inner = master.replace(/<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  const size = 64 * scale;
  const offset = (64 - size) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  ${background ? `<rect width="64" height="64" fill="${background}"/>` : ""}
  <svg x="${offset}" y="${offset}" width="${size}" height="${size}" viewBox="0 0 64 64">${inner}</svg>
</svg>`;
}

/** Renders an SVG at exactly `size` × `size` pixels. */
function render(svg: string, size: number) {
  const sized = svg.replace("<svg ", `<svg width="${size}" height="${size}" `);
  return sharp(Buffer.from(sized)).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
}

async function main() {
  const master = await readFile(out("src/app/icon.svg"), "utf8");
  const plain = variant(master);

  const files: [string, Buffer][] = [
    // Android / PWA: same as the master, transparent background
    ["public/icon-192.png", await render(plain, 192)],
    ["public/icon-512.png", await render(plain, 512)],
    // Maskable: midnight square, logo inside the central safe zone (~60%)
    ["public/icon-maskable-512.png", await render(variant(master, MIDNIGHT, 0.6), 512)],
    // iOS: opaque midnight square (iOS rounds the corners; transparency would turn black)
    ["src/app/apple-icon.png", await render(variant(master, MIDNIGHT, 0.7), 180)],
    // Classic favicon with 16, 32 and 48 px, each rendered on its own
    ["src/app/favicon.ico", await pngToIco(await Promise.all([16, 32, 48].map((s) => render(plain, s))))],
  ];

  for (const [file, data] of files) {
    await writeFile(out(file), data);
    console.log(`${file.padEnd(30)} ${((await stat(out(file))).size / 1024).toFixed(1)} KB`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
