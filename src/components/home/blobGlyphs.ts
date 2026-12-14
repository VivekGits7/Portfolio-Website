// Generative blob lettering, matched to the reference: every letter is a few fat wobbly blobs,
// each filled with its own riso texture. Letters are unicase skeletons on a 10 x 14 grid.
type Pt = [number, number];
type Glyph = { w: number; strokes: Pt[][] };

const G = (strokes: Pt[][], w = 10): Glyph => ({ w, strokes });

const glyphs: Record<string, Glyph> = {
  a: G([[[8, 4.5], [8, 12.5]], [[8, 6], [5, 4], [2, 6], [2, 10.5], [5, 12.5], [8, 10.5]]]),
  b: G([[[2, 1.5], [2, 12.5]], [[2, 7], [5, 5], [8, 7], [8, 10.5], [5, 12.5], [2, 10.5]]]),
  c: G([[[8, 5], [5, 4], [2, 6], [2, 10.5], [5, 12.5], [8, 11.5]]]),
  d: G([[[8, 1.5], [8, 12.5]], [[8, 7], [5, 5], [2, 7], [2, 10.5], [5, 12.5], [8, 10.5]]]),
  e: G([[[2.5, 8], [8, 8], [7, 5], [4.5, 4], [2, 6], [2, 10.5], [5, 12.5], [8, 11.5]]]),
  f: G([[[7.5, 2], [5, 1.5], [3.5, 3], [3.5, 12.5]], [[1.5, 6], [7, 6]]]),
  g: G([[[8, 2.5], [8, 10.2], [6.2, 12.9], [3.2, 12.9], [1.9, 11.4]], [[8, 4.8], [5, 1.9], [2, 4.6], [2, 6], [5, 8], [8, 6.6]]]),
  h: G([[[2, 1.5], [2, 12.5]], [[2, 7], [5, 5], [8, 7], [8, 12.5]]]),
  i: G([[[3, 5.5], [3, 12.5]], [[3, 1.8], [3, 2.2]]], 6),
  j: G([[[6, 5.5], [6, 11.5], [4, 13], [2, 12]], [[6, 1.8], [6, 2.2]]], 8),
  k: G([[[2, 1.5], [2, 12.5]], [[8, 5], [2, 9.5]], [[4.5, 8.5], [8, 12.5]]]),
  l: G([[[3, 1.5], [3, 11.5], [4.5, 12.5]]], 6),
  m: G([[[2, 4.5], [2, 12.5]], [[2, 6], [4.5, 4], [7, 6], [7, 12.5]], [[7, 6], [9.5, 4], [12, 6], [12, 12.5]]], 14),
  n: G([[[2, 4.5], [2, 12.5]], [[2, 6], [5, 4], [8, 6], [8, 12.5]]]),
  o: G([[[5, 4], [2, 6.5], [2, 10], [5, 12.5], [8, 10], [8, 6.5], [5, 4]]]),
  p: G([[[2, 2], [2, 12.5]], [[2, 3.5], [5, 1.8], [8, 3.8], [8, 6.5], [5, 8.5], [2, 7]]]),
  q: G([[[8, 2], [8, 12.5]], [[8, 3.5], [5, 1.8], [2, 3.8], [2, 6.5], [5, 8.5], [8, 7]]]),
  r: G([[[2, 4.5], [2, 12.5]], [[2, 7], [4, 4.5], [7, 4], [8.5, 5]]]),
  s: G([[[8, 5], [5.5, 4], [2.5, 5.5], [3, 8], [7, 9], [8, 11], [5, 12.5], [2, 11.8]]]),
  t: G([[[4, 1.8], [4, 11], [6, 12.5], [8, 12]], [[1.5, 5.5], [8, 5.5]]]),
  u: G([[[2, 4.5], [2, 10.5], [5, 12.5], [8, 10.5]], [[8, 4.5], [8, 12.5]]]),
  v: G([[[2, 4.5], [5, 12.5], [8, 4.5]]]),
  w: G([[[2, 4.5], [4.5, 12.5], [7, 7], [9.5, 12.5], [12, 4.5]]], 14),
  x: G([[[2, 4.5], [8, 12.5]], [[8, 4.5], [2, 12.5]]]),
  y: G([[[2, 4.5], [5, 10]], [[8, 4.5], [4, 13]]]),
  z: G([[[2, 5], [8, 5], [2, 12], [8, 12]]]),
  '0': G([[[5, 1.8], [2, 4.5], [2, 10], [5, 12.5], [8, 10], [8, 4.5], [5, 1.8]]]),
  '1': G([[[2.5, 4], [5, 1.8], [5, 12.5]]], 8),
  '2': G([[[2, 4], [5, 1.8], [8, 4], [8, 6], [2, 12.5], [8.5, 12.5]]]),
  '3': G([[[2, 2.5], [5, 1.8], [8, 3.8], [5, 7], [8, 10], [5, 12.5], [2, 11.8]]]),
  '4': G([[[6.5, 1.8], [1.5, 9.5], [8.5, 9.5]], [[6.5, 5], [6.5, 12.5]]]),
  '5': G([[[8, 1.8], [2.5, 1.8], [2, 6.5], [6, 6], [8, 9], [6, 12.5], [2, 11.8]]]),
  '6': G([[[7.5, 1.8], [3, 5], [2, 10], [5, 12.5], [8, 10.5], [6, 7.5], [2.5, 9]]]),
  '7': G([[[1.5, 1.8], [8.5, 1.8], [4, 12.5]]]),
  '8': G([[[5, 7], [2.5, 4], [5, 1.8], [7.5, 4], [5, 7], [2, 10], [5, 12.5], [8, 10], [5, 7]]]),
  '9': G([[[7.5, 5], [5, 7.5], [2, 5], [5, 1.8], [8, 4.5], [7, 12.5]]]),
  '.': G([[[2.5, 11.8], [2.5, 12.2]]], 5),
  '–': G([[[2, 8], [7, 8]]], 9),
  '-': G([[[2, 8], [7, 8]]], 9),
};

export type Fill = 'solid' | 'empty' | 'vl' | 'hl' | 'dots' | 'check';
export type GlyphShape = { w: number; body: string; blobs: { d: string; fill: Fill }[]; tilt: number; lift: number };

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

const f = (v: number) => v.toFixed(2);

// Catmull-Rom through the points as cubic Beziers; closed when the stroke ends where it starts
function curve(p: Pt[], closed: boolean) {
  const n = p.length;
  const at = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}

// Points every `step` along a polyline
function sample(p: Pt[], step: number): Pt[] {
  const out: Pt[] = [p[0]];
  let carry = 0;
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, ay] = p[i];
    const [bx, by] = p[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    let t = step - carry;
    while (t <= len) {
      out.push([ax + ((bx - ax) * t) / len, ay + ((by - ay) * t) / len]);
      t += step;
    }
    carry = len - (t - step);
  }
  return out;
}

const FILLS: [Fill, number][] = [
  ['solid', 0.3],
  ['empty', 0.24],
  ['vl', 0.16],
  ['hl', 0.1],
  ['dots', 0.12],
  ['check', 0.08],
];
function pickFill(rnd: () => number): Fill {
  let x = rnd();
  for (const [fill, w] of FILLS) if ((x -= w) <= 0) return fill;
  return 'solid';
}

// Letters with corners keep straight joins; the rest are drawn as smooth curves
const SHARP = new Set('kvwxyz147–-');
const SX = 1.25; // the reference letters are wider than they are tall
export const BODY = 4.0; // stroke width of a letter, in glyph units (letter height is 14)

// Width of a line in em, matching the .blob-ch sizing in home.css (letter box minus 0.12em overlap)
export function wordEm(line: string) {
  return [...line].reduce((sum, ch) => {
    if (ch === ' ') return sum + 0.34;
    const g = glyphs[ch.toLowerCase()];
    return sum + (g ? (g.w * SX + 2) / 16 - 0.12 : 0.6);
  }, 0);
}

// One letter: a fat stroke silhouette (body) plus riso blobs that get masked inside it
export function glyph(ch: string, seed: number): GlyphShape | null {
  const key = ch.toLowerCase();
  const g = glyphs[key];
  if (!g) return null;
  const rnd = rng(seed);
  const sharp = SHARP.has(key);
  let body = '';
  const blobs: GlyphShape['blobs'] = [];
  for (const raw of g.strokes) {
    const pts = raw.map(([x, y]): Pt => [x * SX, y]);
    const closed = pts.length > 3 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1];
    body += sharp || pts.length < 3 ? `M${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' L')}` : curve(closed ? pts.slice(0, -1) : pts, closed);
    for (const [cx, cy] of sample(pts, 2.1)) {
      const r = 1.3 + rnd() * 1.1;
      const ring: Pt[] = Array.from({ length: 9 }, (_, k) => {
        const ang = (k / 9) * Math.PI * 2;
        const rr = r * (0.75 + rnd() * 0.5);
        return [cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr];
      });
      blobs.push({ d: curve(ring, true), fill: pickFill(rnd) });
    }
  }
  return { w: g.w * SX, body, blobs, tilt: (rnd() - 0.5) * 3, lift: (rnd() - 0.5) * 0.05 };
}
