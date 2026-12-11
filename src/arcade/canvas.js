// Shared helpers for the canvas games.

export function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = name => cs.getPropertyValue(name).trim();
  return {
    bg: v("--bg"),
    bg2: v("--bg-2"),
    bg3: v("--bg-3"),
    line: v("--line"),
    fg: v("--fg"),
    muted: v("--muted"),
    accent: v("--accent"),
    ok: v("--ok"),
    err: v("--err")
  };
}

// Sizes a canvas for a logical resolution, sharp on high-DPI screens.
export function setupCanvas(canvas, w, h) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

// Pointer position in the canvas's logical coordinates.
export function toCanvas(e, canvas, w, h) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * w,
    y: ((e.clientY - r.top) / r.height) * h
  };
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export const MONO = '"JetBrains Mono Variable", ui-monospace, monospace';

export const isCoarsePointer = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(pointer: coarse)").matches;

// "#rrggbb" -> "rgba(r, g, b, a)"; anything else is returned unchanged.
export function withAlpha(color, alpha) {
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return color;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// Mixes a hex color toward black (amount 0..1 keeps that share of the color).
export function darken(color, keep) {
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return color;
  const n = parseInt(m[1], 16);
  const ch = shift => Math.round(((n >> shift) & 255) * keep);
  const hex = v => v.toString(16).padStart(2, "0");
  return `#${hex(ch(16))}${hex(ch(8))}${hex(ch(0))}`;
}
