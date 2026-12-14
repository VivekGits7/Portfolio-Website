import type { Flap, Scrap, Tear } from '@/components/home/mountainData';

const W = 1440;
const H = 420;
const EDGE = '#fbfaf6'; // the thin white fibre line along the tear, a fixed 2px however the svg stretches
const TIPS = ['#c9c5bd', '#b5b1a9', '#a29e96']; // how grey a folded piece gets toward its tip
const FOLD_SLOTS = 6; // most folds a tear has
const SCRAP_SLOTS = 4;

type P = [number, number];
const pt = ([x, y]: P) => `${x.toFixed(1)},${y.toFixed(1)}`;
const mix = (p: number, q: number, k: number) => p + (q - p) * k;
// Ridge height at any x, between its points
const ridgeAt = (r: number[], x: number) => {
  const f = Math.min(Math.max(x, 0), W) / (W / (r.length - 1));
  const i = Math.min(Math.floor(f), r.length - 2);
  return r[i] + (r[i + 1] - r[i]) * (f - i);
};

// A line from p to q torn into small uneven steps (jitter j, one value per step), like a ripped paper edge
function torn(p: P, q: P, j: number[]): P[] {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const [nx, ny] = [(p[1] - q[1]) / len, (q[0] - p[0]) / len];
  return j.map((v, k) => {
    const t = (k + 1) / (j.length + 1);
    return [p[0] + (q[0] - p[0]) * t + nx * v, p[1] + (q[1] - p[1]) * t + ny * v];
  });
}

// One folded piece: its top rides the tear from a to b, its torn sides meet at a tip below (or above) the edge
function fold(r: number[], f: Flap) {
  const step = W / (r.length - 1);
  const A: P = [f.a, ridgeAt(r, f.a)];
  const B: P = [f.b, ridgeAt(r, f.b)];
  const tx = f.a + (f.b - f.a) * (0.5 + f.lean * 0.35);
  const T: P = [tx, ridgeAt(r, tx) + f.dir * f.depth];
  const ox = (f.a + f.b) / 2;
  const O: P = [ox, ridgeAt(r, ox)];
  if (f.depth < 0.5) return { d: '', fold: O, tip: T };
  const top: P[] = [A];
  for (let i = Math.floor(f.a / step) + 1; i * step < f.b; i++) top.push([i * step, r[i]]);
  const outline = [...top, B, ...torn(B, T, f.jit.slice(0, 4)), T, ...torn(T, A, f.jit.slice(4))];
  return { d: `M${outline.map(pt).join(' L')} Z`, fold: O, tip: T };
}

// A small torn bit of paper lying `dy` below the tear: outline radii at even angles, flattened a little
function scrap(r: number[], s: Scrap) {
  const pts = s.rr.map((rr, k): P => {
    const ang = (k / s.rr.length) * Math.PI * 2;
    return [Math.cos(ang) * rr * 1.3, Math.sin(ang) * rr * 0.8];
  });
  const y = Math.min(H - 14, ridgeAt(r, s.x) + s.dy);
  return { d: `M${pts.map(pt).join(' L')} Z`, transform: `translate(${s.x.toFixed(1)} ${y.toFixed(1)}) rotate(${s.rot.toFixed(0)})` };
}

// Hill outline and its white edge, both from the ridge
export function drawTear(t: Tear) {
  const step = W / (t.ridge.length - 1);
  const pts = t.ridge.map((y, i) => `${(i * step).toFixed(1)},${y.toFixed(1)}`).join(' L');
  return { body: `M0,${H} L${pts} L${W},${H} Z`, edge: `M${pts}` };
}

// A slide change in two beats. While the tear moves, the old pieces stay stuck to it: folds fold back into the edge,
// scraps ride along and fade. Once it has settled, the new pieces come out: folds unfold, scraps drop in and land.
export function leaving(A: Tear, B: Tear) {
  return (k: number): Tear => ({
    ridge: A.ridge.map((y, i) => mix(y, B.ridge[i], k)),
    flaps: A.flaps.map((f) => ({ ...f, depth: f.depth * (1 - k) })),
    scraps: A.scraps.map((s) => ({ ...s, o: 1 - k })),
  });
}
export function arriving(B: Tear) {
  return (g: number): Tear => ({
    ridge: B.ridge,
    flaps: B.flaps.map((f) => ({ ...f, depth: f.depth * g })),
    scraps: B.scraps.map((s) => ({ ...s, dy: s.dy - (1 - g) * 60, rot: s.rot + (1 - g) * 70, o: Math.min(1, g * 1.5) })),
  });
}

// Redraw a rendered <Mountain> as another tear (hill, edge, folds with their shading, scraps), every frame of a morph
export function paintTear(svg: SVGElement, t: Tear) {
  const d = drawTear(t);
  svg.querySelector('.mtn-body')!.setAttribute('d', d.body);
  svg.querySelector('.mtn-clip path')!.setAttribute('d', d.body);
  svg.querySelector('.mtn-edge')!.setAttribute('d', d.edge);
  svg.querySelectorAll('.mtn-flap path').forEach((p, k) => {
    const f = t.flaps[k];
    const g = f ? fold(t.ridge, f) : null;
    p.setAttribute('d', g?.d ?? '');
    const grad = svg.querySelector(`#${svg.id}-f${k}`);
    if (!g || !grad) return;
    grad.setAttribute('x1', String(g.fold[0]));
    grad.setAttribute('y1', String(g.fold[1]));
    grad.setAttribute('x2', String(g.tip[0]));
    grad.setAttribute('y2', String(g.tip[1]));
    grad.lastElementChild!.setAttribute('stop-color', TIPS[f.shade]);
  });
  svg.querySelectorAll('.mtn-scrap path').forEach((p, k) => {
    const s = t.scraps[k];
    if (!s) return p.setAttribute('d', '');
    const c = scrap(t.ridge, s);
    p.setAttribute('d', c.d);
    p.setAttribute('transform', c.transform);
    p.setAttribute('opacity', String(Math.max(0, s.o ?? 1)));
  });
}

// Torn paper hill: paper grain, pieces folded down or up along the tear, torn bits fallen onto it, white fibre edge.
// `paper`: paper sky over a red hill (the paper casts a soft shadow into the red); otherwise a paper hill on red.
export function Mountain({ tear, fill, id, paper, className = '' }: { tear: Tear; fill: string; id: string; paper: boolean; className?: string }) {
  const { body, edge } = drawTear(tear);
  const folds = Array.from({ length: FOLD_SLOTS }, (_, k) => (tear.flaps[k] ? { ...fold(tear.ridge, tear.flaps[k]), shade: tear.flaps[k].shade } : null));
  const scraps = Array.from({ length: SCRAP_SLOTS }, (_, k) => (tear.scraps[k] ? scrap(tear.ridge, tear.scraps[k]) : null));
  return (
    <svg id={id} aria-hidden viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={`mountain ${className}`}>
      <defs>
        {paper ? (
          <filter id={`${id}-sh`} x="-5%" y="-10%" width="110%" height="120%">
            <feComponentTransfer in="SourceAlpha">
              <feFuncA type="table" tableValues="1 0" />
            </feComponentTransfer>
            <feGaussianBlur stdDeviation="4" />
            <feOffset dy="4" result="off" />
            <feFlood floodColor="#000" floodOpacity="0.26" />
            <feComposite in2="off" operator="in" />
            <feComposite in2="SourceAlpha" operator="in" result="inner" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="inner" />
            </feMerge>
          </filter>
        ) : (
          <filter id={`${id}-sh`} x="-5%" y="-20%" width="110%" height="140%">
            <feDropShadow dx="0" dy="-3" stdDeviation="5" floodOpacity="0.18" />
          </filter>
        )}
        {/* Paper grain: fine fibre noise, kept to the hill */}
        <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85 0.5" numOctaves={3} seed={7} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <clipPath id={`${id}-clip`} className="mtn-clip">
          <path d={body} />
        </clipPath>
        <filter id={`${id}-fsh`} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="1.5" dy="3" stdDeviation="2.5" floodOpacity="0.24" />
        </filter>
        {folds.map((g, k) => (
          <linearGradient key={k} id={`${id}-f${k}`} gradientUnits="userSpaceOnUse" x1={g?.fold[0] ?? 0} y1={g?.fold[1] ?? 0} x2={g?.tip[0] ?? 0} y2={g?.tip[1] ?? 1}>
            <stop offset="0" stopColor="#fbfaf7" />
            <stop offset="0.45" stopColor="#e6e3dd" />
            <stop offset="1" stopColor={TIPS[g?.shade ?? 0]} />
          </linearGradient>
        ))}
      </defs>
      <path className="mtn-body" d={body} fill={fill} filter={`url(#${id}-sh)`} />
      <rect width={W} height={H} filter={`url(#${id}-grain)`} clipPath={`url(#${id}-clip)`} opacity={0.09} style={{ mixBlendMode: 'multiply' }} />
      {scraps.map((c, k) => (
        <g key={k} className="mtn-scrap" filter={`url(#${id}-fsh)`}>
          <path d={c?.d ?? ''} transform={c?.transform} fill={paper ? '#efece6' : '#e0402c'} />
        </g>
      ))}
      {folds.map((g, k) => (
        <g key={k} className="mtn-flap" filter={`url(#${id}-fsh)`}>
          <path d={g?.d ?? ''} fill={`url(#${id}-f${k})`} />
        </g>
      ))}
      <path className="mtn-edge" d={edge} fill="none" stroke={EDGE} strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
