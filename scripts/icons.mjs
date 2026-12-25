/**
 * Draws PlayGarage's icon, a garage with its door rolled up on a play button, in every
 * size the app needs. Run it after changing the drawing and commit the files:
 *
 *   node scripts/icons.mjs
 */

import { writeFileSync } from "node:fs";
import sharp from "sharp"; // comes with Next

const YELLOW = "#ffd21f";
const PURPLE = "#6a3df0";
const NAVY = "#17132e";

const WALLS = "M256 104 L412 200 V392 H100 V200 Z";
const block = (color, dy = 0) =>
  `<path transform="translate(0 ${dy})" d="${WALLS}" fill="${color}" stroke="${color}" stroke-width="52" stroke-linejoin="round"/>`;

/** `scale` sizes the garage in its square; `small` drops the door, for sizes where it would only be a smudge. */
function icon({ scale = 1, small = false }) {
  const inside = small
    ? `<path d="M196 196 V372 L352 284 Z" fill="#fff" stroke="#fff" stroke-width="28" stroke-linejoin="round"/>`
    : `<path d="M128 426 V212 a20 20 0 0 1 20 -20 H364 a20 20 0 0 1 20 20 V426 Z" fill="${NAVY}"/>
       <path d="M128 254 V212 a20 20 0 0 1 20 -20 H364 a20 20 0 0 1 20 20 V254 Z" fill="#fff"/>
       <rect x="128" y="217" width="256" height="12" fill="${PURPLE}"/>
       <path d="M218 290 V396 L312 343 Z" fill="${YELLOW}" stroke="${YELLOW}" stroke-width="22" stroke-linejoin="round"/>`;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
    <rect width="512" height="512" fill="${YELLOW}"/>
    <g transform="translate(256 256) rotate(-6) scale(${scale}) translate(-256 -262)">
      ${block(NAVY, 28)}${block(PURPLE)}${inside}
    </g>
  </svg>`);
}

const png = (size, options = {}) => sharp(icon(options), { density: 288 }).resize(size, size).removeAlpha().png().toBuffer();

writeFileSync("public/icons/icon-192.png", await png(192));
writeFileSync("public/icons/icon-512.png", await png(512));
// Android crops this one to a circle or other shape: everything stays in the middle 80%.
writeFileSync("public/icons/maskable-512.png", await png(512, { scale: 0.8 }));
writeFileSync("app/apple-icon.png", await png(180));

// favicon.ico: a small header, then one PNG for each size.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => sharp(icon({ scale: 1.12, small: size < 48 }), { density: 288 }).resize(size, size).ensureAlpha().png().toBuffer()));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
images.forEach((image, i) => {
  const at = 6 + 16 * i;
  header.writeUInt8(sizes[i], at);
  header.writeUInt8(sizes[i], at + 1);
  header.writeUInt16LE(1, at + 4);
  header.writeUInt16LE(32, at + 6);
  header.writeUInt32LE(image.length, at + 8);
  header.writeUInt32LE(offset, at + 12);
  offset += image.length;
});
writeFileSync("app/favicon.ico", Buffer.concat([header, ...images]));
