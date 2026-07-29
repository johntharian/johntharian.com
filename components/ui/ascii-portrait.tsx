"use client";

import { useEffect, useRef } from "react";

/* ══════════════════════════════════════════════════════════════════════════
 *  TUNING SURFACE — the two functions below are the whole aesthetic.
 *  Everything else in this file is plumbing that exists to call them.
 * ══════════════════════════════════════════════════════════════════════════ */

/**
 * TODO(john): the glyph ramp defines the entire texture of the portrait.
 *
 *   " .:-=+*#%@"                          soft, photographic, reads as a drawing
 *   " .'`^\",:;Il!i><~+_-?][}{1)(|/*#MW&8%B@$"   dense, technical, reads as a scan
 *   " ░▒▓█"                                blocky, closer to a pixel portrait
 *
 * Sparse ramps give you shape. Dense ramps give you texture. The current
 * choice sits in the middle — swap the string and reload to feel the difference.
 *
 * @param lum normalized luminance, 0 (black) → 1 (white)
 */
const GLYPH_RAMP = " .:-=+*#%@";

function luminanceToGlyph(lum: number): string {
  const i = Math.round(lum * (GLYPH_RAMP.length - 1));
  return GLYPH_RAMP[Math.max(0, Math.min(GLYPH_RAMP.length - 1, i))];
}

/**
 * TODO(john): how the cursor deforms the field.
 *
 *   repel   glyphs flee the pointer, the portrait tears open  (dramatic; can feel hostile)
 *   attract glyphs pull inward, the portrait condenses         (calmer, subtler)
 *   swirl   angular offset scaled by distance                  (most alive; hardest to keep legible)
 *
 * RADIUS controls whether this is a whisper or a shout. STRENGTH is measured
 * in source pixels of sampling offset — past ~30 the face stops being a face.
 *
 * Currently: repel with a smooth quadratic falloff.
 *
 * @param cx,cy cell centre in canvas CSS pixels
 * @param mx,my pointer position in canvas CSS pixels
 * @returns sampling offset in source-image pixels
 */
const RADIUS = 220;
const STRENGTH = 26;

function cursorDisplacement(
  cx: number,
  cy: number,
  mx: number,
  my: number,
): { dx: number; dy: number } {
  const vx = cx - mx;
  const vy = cy - my;
  const dist = Math.hypot(vx, vy);
  if (dist > RADIUS || dist < 0.001) return { dx: 0, dy: 0 };

  const falloff = (1 - dist / RADIUS) ** 2;
  const push = (falloff * STRENGTH) / dist;
  return { dx: vx * push, dy: vy * push };
}

/* ══════════════════════════════════════════════════════════════════════════
 *  Plumbing
 * ══════════════════════════════════════════════════════════════════════════ */

/** Width of one character cell in CSS pixels. Drives the whole resolution. */
const CELL_W = 7;
/** Monospace cells are taller than wide; this keeps the portrait un-squashed. */
const CELL_ASPECT = 1.85;
/** Resolution the source image is downsampled to before luminance extraction. */
const SAMPLE_W = 320;

type LumField = {
  data: Float32Array;
  w: number;
  h: number;
};

/** Downsample an image to a normalized luminance field with stretched contrast. */
function extractLuminance(img: HTMLImageElement): LumField {
  const w = SAMPLE_W;
  const h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * w));

  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const octx = off.getContext("2d", { willReadFrequently: true })!;
  octx.drawImage(img, 0, 0, w, h);

  const { data: px } = octx.getImageData(0, 0, w, h);
  const lum = new Float32Array(w * h);

  let min = 1;
  let max = 0;
  for (let i = 0; i < lum.length; i++) {
    // Rec. 709 luma — matches how the eye weights the channels.
    const v =
      (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) /
      255;
    lum[i] = v;
    if (v < min) min = v;
    if (v > max) max = v;
  }

  // Stretch to the full 0..1 range. Without this a dim photo maps to three
  // glyphs and the portrait reads as mud.
  const range = Math.max(0.0001, max - min);
  for (let i = 0; i < lum.length; i++) lum[i] = (lum[i] - min) / range;

  return { data: lum, w, h };
}

/** Cheap value noise — the fallback field when the portrait can't be loaded. */
function noiseField(w: number, h: number): LumField {
  const data = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = Math.sin(x * 0.11) * Math.cos(y * 0.13);
      const b = Math.sin((x + y) * 0.05);
      data[y * w + x] = (a * 0.5 + b * 0.5 + 1) / 2;
    }
  }
  return { data, w, h };
}

export function AsciiPortrait({
  src = "/portrait.jpg",
  className,
}: {
  src?: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let field: LumField = noiseField(SAMPLE_W, SAMPLE_W);
    let raf = 0;
    let disposed = false;

    // Pointer state. `power` decays to 0 so the portrait reassembles on exit.
    let mx = -9999;
    let my = -9999;
    let power = 0;

    let cols = 0;
    let rows = 0;
    let cellH = CELL_W * CELL_ASPECT;
    let cssW = 0;
    let cssH = 0;

    const styles = getComputedStyle(document.documentElement);
    const fg = styles.getPropertyValue("--foreground").trim() || "#e8e8e3";

    function layout() {
      const rect = canvas!.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssW = rect.width;
      cssH = rect.height;
      cellH = CELL_W * CELL_ASPECT;
      cols = Math.ceil(cssW / CELL_W);
      rows = Math.ceil(cssH / cellH);

      canvas!.width = Math.round(cssW * dpr);
      canvas!.height = Math.round(cssH * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = `${cellH * 0.92}px ${styles.getPropertyValue("--font-mono-stack") || "monospace"}`;
      ctx!.textBaseline = "top";
    }

    /**
     * Map a cell to a source pixel using a cover fit, so the portrait fills the
     * canvas at any aspect ratio without distortion.
     */
    function sampleAt(u: number, v: number, ox: number, oy: number): number {
      const gridAspect = cssW / cssH;
      const imgAspect = field.w / field.h;

      let su: number;
      let sv: number;
      if (imgAspect > gridAspect) {
        const scale = gridAspect / imgAspect;
        su = 0.5 + (u - 0.5) * scale;
        sv = v;
      } else {
        const scale = imgAspect / gridAspect;
        su = u;
        sv = 0.5 + (v - 0.5) * scale;
      }

      const x = Math.round(su * field.w + ox);
      const y = Math.round(sv * field.h + oy);
      if (x < 0 || y < 0 || x >= field.w || y >= field.h) return 0;
      return field.data[y * field.w + x];
    }

    function draw(t: number) {
      if (disposed || cols === 0) return;
      ctx!.clearRect(0, 0, cssW, cssH);

      // Slow ambient drift so the field breathes even with no pointer.
      const drift = reduceMotion ? 0 : Math.sin(t * 0.0004) * 1.5;

      let currentBucket = -1;
      for (let r = 0; r < rows; r++) {
        const cy = r * cellH + cellH / 2;
        const v = (r + 0.5) / rows;

        for (let c = 0; c < cols; c++) {
          const cx = c * CELL_W + CELL_W / 2;
          const u = (c + 0.5) / cols;

          let ox = drift;
          let oy = 0;
          if (power > 0.001) {
            const d = cursorDisplacement(cx, cy, mx, my);
            ox += d.dx * power;
            oy += d.dy * power;
          }

          const lum = sampleAt(u, v, ox, oy);
          if (lum < 0.06) continue; // skip near-black cells entirely

          // Quantize alpha into 12 buckets and only touch fillStyle when the
          // bucket changes. Neighbouring cells are usually similar, so this
          // collapses thousands of state changes into a few dozen per row.
          const bucket = Math.min(11, Math.floor(lum * 12));
          if (bucket !== currentBucket) {
            currentBucket = bucket;
            ctx!.fillStyle = fg;
            ctx!.globalAlpha = 0.14 + (bucket / 11) * 0.72;
          }

          ctx!.fillText(luminanceToGlyph(lum), c * CELL_W, r * cellH);
        }
      }
      ctx!.globalAlpha = 1;
    }

    let last = 0;
    function loop(t: number) {
      if (disposed) return;
      // 30fps is plenty for a glyph field and halves the fillText budget.
      if (t - last >= 33) {
        last = t;
        power += (targetPower() - power) * 0.12;
        draw(t);
      }
      raf = requestAnimationFrame(loop);
    }

    function targetPower() {
      return mx < -1000 ? 0 : 1;
    }

    function onPointerMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    }
    function onPointerLeave() {
      mx = -9999;
      my = -9999;
    }

    const ro = new ResizeObserver(() => {
      layout();
      if (reduceMotion) draw(0);
    });

    // Fonts must be resolved before the first fillText or the glyphs land in a
    // fallback face and the grid metrics are wrong.
    const start = () => {
      layout();
      if (reduceMotion) {
        draw(0);
      } else {
        raf = requestAnimationFrame(loop);
        window.addEventListener("pointermove", onPointerMove, {
          passive: true,
        });
        window.addEventListener("pointerleave", onPointerLeave, {
          passive: true,
        });
      }
      ro.observe(canvas!);
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((resolve) => {
        img.onload = () => {
          try {
            field = extractLuminance(img);
          } catch {
            /* keep the noise fallback */
          }
          resolve();
        };
        // A missing portrait must never block the hero — fall through to noise.
        img.onerror = () => resolve();
      }),
    ]).then(() => {
      if (!disposed) start();
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [src]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className}
      style={{ display: "block", width: "100%", height: "100%" }}
    />
  );
}
