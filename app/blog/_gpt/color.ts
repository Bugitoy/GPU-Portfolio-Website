// Colour scales for the GPT post's figures, on the blog's dark panel. Each one does a single job:
//   weight    sequential, accent green: an attention weight or probability, 0 recedes into the panel
//   score     diverging, blue below zero / orange above / grey at zero: a raw attention score
//   surprise  sequential, orange: how unexpected a character was to the model
// The poles are the blog's validated series colours (--s2 #338ced, --s3 #e76624) and its accent (#b4e35a).

type RGB = [number, number, number];
const PANEL: RGB = [23, 23, 26];
const MID: RGB = [56, 56, 56];
const GREEN: RGB = [180, 227, 90];
const BLUE: RGB = [51, 140, 237];
const ORANGE: RGB = [231, 102, 36];

const mix = (a: RGB, b: RGB, t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`;
const clamp = (t: number) => Math.max(0, Math.min(1, t));

// weight in [0, 1]; `ink` says which text colour stays readable on it
export function weightBg(w: number) {
  const t = Math.sqrt(clamp(w)); // a square root, so small but real weights still show
  return { background: mix(PANEL, GREEN, t), color: t > 0.62 ? '#0b0b0c' : '#f2f2ee' };
}

// a raw score against the largest magnitude on show. Capped at 0.7 of the pole so light text stays above 4.5:1.
export function scoreBg(v: number, max: number) {
  const t = 0.7 * clamp(Math.abs(v) / max);
  return { background: mix(MID, v < 0 ? BLUE : ORANGE, t), color: '#f2f2ee' };
}

// surprise in nats (−ln p); 4 nats (p ≈ 2%) and above is full strength
export function surpriseBg(nats: number) {
  const t = 0.85 * clamp(nats / 4);
  return mix(PANEL, ORANGE, t);
}

// 0.1234 → "12%", tiny values keep one decimal
export const pct = (p: number) => (p >= 0.095 ? `${Math.round(p * 100)}%` : `${(p * 100).toFixed(1)}%`);
export const num = (v: number, d = 1) => (v < 0 ? `−${(-v).toFixed(d)}` : v.toFixed(d));
