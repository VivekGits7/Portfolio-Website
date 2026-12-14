// Hand-torn paper hills, one silhouette per slide. 1440 x 420 box; every ridge has the same number of points
// so any two tears can morph into each other.
// Flap: a piece of the tear folded over between x `a` and `b`; dir 1 hangs down, -1 curls up; `lean` tips it sideways;
// `jit` is how ragged its two torn sides are. Scrap: a torn bit lying `dy` below the tear at x, turned `rot`,
// outline radii `rr`, opacity `o`. Everything sits relative to the tear, so the pieces ride the edge when it moves.
export type Flap = { a: number; b: number; dir: 1 | -1; depth: number; lean: number; shade: number; jit: number[] };
export type Scrap = { x: number; dy: number; rot: number; rr: number[]; o?: number };
export type Tear = { ridge: number[]; flaps: Flap[]; scraps: Scrap[] };

const W = 1440;
const H = 420;
const STEP = 15;
const COLS = W / STEP + 1;

// Small seeded random so each slide gets its own tear, the same on every load
function rng(seed: number) {
  let a = seed * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A landscape profile: e < 1 is a sharp summit, e > 1 a broad plateau; bumps add side peaks (negative = valley)
type Profile = { e: number; left: number; right: number; bumps: [at: number, h: number, w: number][]; rough: number; nicks: number };
const PROFILES: Profile[] = [
  { e: 0.85, left: 1, right: 1, bumps: [], rough: 1, nicks: 0.12 }, // single summit
  { e: 1.7, left: 1, right: 1, bumps: [[-0.62, 50, 0.1], [0.72, 40, 0.1]], rough: 0.7, nicks: 0.16 }, // broad plateau
  { e: 0.7, left: 0.8, right: 1.15, bumps: [[0.45, 75, 0.15]], rough: 1.1, nicks: 0.1 }, // leaning slope with a shoulder
  { e: 1.1, left: 1, right: 1, bumps: [[-0.42, 95, 0.1], [0.44, 85, 0.1]], rough: 0.9, nicks: 0.18 }, // twin side peaks
  { e: 1, left: 1.05, right: 0.95, bumps: [[-0.52, 80, 0.07], [-0.3, -40, 0.06], [0.38, 70, 0.08], [0.72, 45, 0.06]], rough: 1.2, nicks: 0.2 }, // rugged ridge, notched valley
  { e: 0.6, left: 1, right: 1, bumps: [[-0.32, 45, 0.06], [0.26, 60, 0.05], [0.62, 95, 0.08]], rough: 1.3, nicks: 0.22 }, // jagged range
  { e: 1.3, left: 1.1, right: 0.95, bumps: [[0.7, 110, 0.14]], rough: 0.8, nicks: 0.12 }, // far summit on the right
  { e: 0.9, left: 1, right: 1, bumps: [[-0.56, 70, 0.12], [-0.2, 30, 0.05], [0.52, 55, 0.1]], rough: 1, nicks: 0.16 }, // rough mixed ridge
];

export function handTorn(index: number): Tear {
  const p = PROFILES[index % PROFILES.length];
  const r = rng(index * 7 + 3);
  const [p1, p2, p3] = [r() * 6, r() * 6, r() * 6];
  const ridge: number[] = [];
  for (let i = 0; i < COLS; i++) {
    const x = i * STEP;
    const d = (x - W / 2) / (W / 2);
    const ad = Math.abs(d);
    let y = 48 + 252 * Math.pow(ad, p.e) * (d < 0 ? p.left : p.right);
    for (const [at, h, w] of p.bumps) y -= h * Math.exp(-(((d - at) / w) ** 2));
    // Hand-torn: a few slow uneven ripples, a whisker of fibre jitter, the odd small torn peak
    y += p.rough * (9 * Math.sin(x / 97 + p1) + 5 * Math.sin(x / 43 + p2) + 2.5 * Math.sin(x / 19 + p3)) * Math.max(ad, 0.3);
    y += (r() - 0.5) * 1.6;
    if (ad > 0.12 && r() < p.nicks) y -= 8 + r() * 16;
    if (Math.abs(x - W / 2) < 50) y = 46 + r() * 4; // level spot for the crate
    ridge.push(Math.min(H - 40, Math.max(28, y)));
  }
  const at = (x: number) => ridge[Math.round(x / STEP)];
  const clear = (x: number, room: number) => Math.abs(x - W / 2) > room; // keep the crate's spot free

  // Folded pieces spread along the tear, a few hanging down, some curling up
  const flaps: Flap[] = [];
  for (const c of [0.05, 0.17, 0.3, 0.7, 0.83, 0.95]) {
    if (r() < 0.22) continue;
    const mid = c * W + (r() - 0.5) * 60;
    const half = 26 + r() * 34;
    if (!clear(mid, 120 + half)) continue;
    const dir = r() < 0.62 ? 1 : -1;
    const y = at(mid);
    const depth = Math.min((34 + r() * 46) * (half / 45), dir > 0 ? H - 12 - y : y - 8);
    const jit = Array.from({ length: 8 }, () => (r() - 0.5) * 6);
    flaps.push({ a: Math.max(0, mid - half), b: Math.min(W, mid + half), dir, depth, lean: (r() - 0.5) * 1.4, shade: Math.floor(r() * 3), jit });
  }
  // Torn bits of the top sheet lying on the hill below the edge
  const scraps: Scrap[] = [];
  while (scraps.length < 4) {
    const x = 40 + r() * (W - 80);
    if (!clear(x, 150)) continue;
    const size = 6 + r() * 9;
    scraps.push({ x, dy: 22 + r() * 70, rot: r() * 360, rr: Array.from({ length: 6 }, () => size * (0.55 + r() * 0.6)) });
  }
  return { ridge, flaps, scraps };
}

// A low torn paper band instead of a hill: the edge rides around `base` with slow ripples and a few torn bumps,
// and both ends sit exactly on `base`, so tiles laid side by side join into one long tear. Folds curl over the edge
// onto the other sheet; scraps lie on the paper just under the edge, clear of the text on it.
export function bandTorn(index: number, base: number): Tear {
  const r = rng(index * 13 + 5);
  const [p1, p2, p3] = [r() * 6, r() * 6, r() * 6];
  // A few broad torn bumps, mostly reaching over the edge, the odd one biting into the paper
  const bumps = Array.from({ length: 2 + Math.floor(r() * 2) }, () => ({ at: 160 + r() * (W - 320), w: 34 + r() * 40, h: (10 + r() * 16) * (r() < 0.75 ? 1 : -0.6) }));
  const ridge: number[] = [];
  for (let i = 0; i < COLS; i++) {
    const x = i * STEP;
    const fade = Math.min(1, x / 90, (W - x) / 90);
    let y = base + fade * (10 * Math.sin(x / 131 + p1) + 5 * Math.sin(x / 47 + p2) + 2 * Math.sin(x / 19 + p3) + (r() - 0.5) * 1.6);
    for (const b of bumps) y -= b.h * Math.max(0, 1 - Math.abs(x - b.at) / b.w) ** 1.3;
    ridge.push(y);
  }
  const at = (x: number) => ridge[Math.round(x / STEP)];
  const flaps: Flap[] = [];
  for (const c of [0.14, 0.33, 0.52, 0.71, 0.88]) {
    if (r() < 0.3) continue;
    const mid = c * W + (r() - 0.5) * 50;
    const half = 22 + r() * 22;
    // Always curl over onto the red: a fold hanging into the paper would cover the text on it
    const depth = Math.min(26 + r() * 30, at(mid) - 8);
    const jit = Array.from({ length: 8 }, () => (r() - 0.5) * 6);
    flaps.push({ a: mid - half, b: mid + half, dir: -1, depth, lean: (r() - 0.5) * 1.4, shade: Math.floor(r() * 3), jit });
  }
  const scraps: Scrap[] = [];
  for (let k = 0; k < 3; k++) {
    const size = 5 + r() * 7;
    scraps.push({ x: 120 + r() * (W - 240), dy: 5 + r() * 4, rot: r() * 360, rr: Array.from({ length: 6 }, () => size * (0.55 + r() * 0.6)) });
  }
  return { ridge, flaps, scraps };
}
