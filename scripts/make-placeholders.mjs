/*
 * Generates the neutral placeholder images referenced by the travel template,
 * so `content/travel/template.mdx` renders correctly before any real photos
 * exist. Run once; delete the outputs when you have your own.
 *
 *   node scripts/make-placeholders.mjs
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";

const require = createRequire(import.meta.url);

// sharp is a transitive dependency of next, so pnpm's strict node_modules
// hides it from a top-level require. Fall back to the .pnpm store.
let sharp;
try {
  sharp = require("sharp");
} catch {
  const { globSync } = await import("node:fs");
  const [hit] = globSync("node_modules/.pnpm/sharp@*/node_modules/sharp");
  if (!hit) throw new Error("sharp not found — run `pnpm add -D sharp`");
  sharp = require(`${process.cwd()}/${hit}`);
}

const OUT = "public/travel/example";
mkdirSync(OUT, { recursive: true });

const files = [
  { name: "cover.jpg", w: 1600, h: 1067, tone: 42 },
  { name: "road.jpg", w: 1600, h: 1067, tone: 58 },
  { name: "valley.jpg", w: 1600, h: 1067, tone: 34 },
  { name: "a.jpg", w: 1000, h: 1250, tone: 50 },
  { name: "b.jpg", w: 1000, h: 1250, tone: 66 },
];

for (const { name, w, h, tone } of files) {
  // A soft vertical ramp with grain — reads as a photograph at thumbnail size
  // without pretending to be a real place.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgb(${tone + 26},${tone + 26},${tone + 24})"/>
        <stop offset="100%" stop-color="rgb(${tone - 14},${tone - 14},${tone - 16})"/>
      </linearGradient>
      <filter id="n"><feTurbulence baseFrequency="0.85" numOctaves="3"/>
        <feColorMatrix type="saturate" values="0"/></filter>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#g)"/>
    <rect width="${w}" height="${h}" filter="url(#n)" opacity="0.07"/>
    <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle"
      font-family="monospace" font-size="${Math.round(w / 34)}"
      fill="rgba(255,255,255,0.22)" letter-spacing="6">PLACEHOLDER</text>
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 78 }).toFile(`${OUT}/${name}`);
  console.log(`${OUT}/${name}  ${w}x${h}`);
}
