import { useRef } from 'react';
import { useLenis } from 'lenis/react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { milestones } from '@/data/story';
import { person } from '@/data/site';
import { BlobWord } from '@/components/home/BlobWord';
import { Mountain, paintTear } from '@/components/home/Mountain';
import { bandTorn } from '@/components/home/mountainData';

// Ink mascots behind each milestone's text: src/assets/mascot/journey/NN-name.webp, NN = the milestone number
const mascots = import.meta.glob<string>('../../assets/mascot/journey/*.webp', { eager: true, query: '?url', import: 'default' });
const mascotByNumber = new Map(Object.entries(mascots).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('/') + 3), url]));
const mascotFor = (i: number) => mascotByNumber.get(String(i + 1).padStart(2, '0'));

// Track geometry in px: one milestone every STEP along a wave, with a curl every few stops
const STEP = 360;
const PAD = 76; // first milestone's card lines up with the page's 40px side padding
const H = 480;
const MID = 250;
const AMP = 50;
const pts = milestones.map((_, i) => ({ x: PAD + i * STEP, y: MID + (i % 2 ? AMP : -AMP) }));
const END = pts[pts.length - 1].x + 520;

const segs = [
  { d: `M0,${MID} C${pts[0].x / 2},${MID} ${pts[0].x / 2},${pts[0].y} ${pts[0].x},${pts[0].y}`, xs: 0, xe: pts[0].x },
  ...pts.slice(0, -1).map((a, i) => {
    const b = pts[i + 1];
    const loop = i % 4 === 2;
    const c = loop
      ? `C${a.x + STEP * 2},${a.y + 200} ${b.x - STEP * 2},${b.y + 200} ${b.x},${b.y}`
      : `C${a.x + STEP / 2},${a.y} ${b.x - STEP / 2},${b.y} ${b.x},${b.y}`;
    return { d: `M${a.x},${a.y} ${c}`, xs: a.x, xe: b.x };
  }),
  (() => {
    const p = pts[pts.length - 1];
    return { d: `M${p.x},${p.y} C${p.x + 200},${p.y} ${END - 200},${MID} ${END},${MID}`, xs: p.x, xe: END };
  })(),
];

// The pen starts just past the first stop and reveals one stop at a time. The track holds still while the pen
// crosses the screen, then slides once the pen reaches its spot. Either way, 1px of scroll moves the pen 1px.
const START = PAD + 40;
const pen = () => Math.min(window.innerWidth * 0.74, 1080); // capped so wide screens don't show two at once
const lead = () => Math.max(0, pen() - START);
const total = () => lead() + END - window.innerWidth;

// Torn paper bands framing the red, top and bottom, laid as tiles along the whole track so they slide with it.
// A tile is at least 1100px wide, so this many always cover the track plus a screen.
const TILES = Math.ceil((END + 1440) / 1100);
const topTears = Array.from({ length: TILES }, (_, i) => bandTorn(40 + i, 285));
const bottomTears = Array.from({ length: TILES }, (_, i) => bandTorn(80 + i, 345));
const bandTears = [...topTears, ...bottomTears];
// A fold springs open with a little overshoot, like the slide tears do
const springOut = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);

export function Journey() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const stRef = useRef<ScrollTrigger | undefined>(undefined);

  useGSAP(
    () => {
      const tr = track.current!;
      const lines = [...tr.querySelectorAll<SVGPathElement>('.j-seg')];
      const dots = [...tr.querySelectorAll<SVGCircleElement>('.j-dot')];
      const cards = [...tr.querySelectorAll<HTMLElement>('.journey-card, .journey-note')];
      const chips = [...root.current!.querySelectorAll<HTMLElement>('.year-chip')];
      const rail = root.current!.querySelector<HTMLElement>('.year-chips')!;
      const marker = rail.querySelector<HTMLElement>('.year-marker')!;
      // One underline slides under a year: the current one, or the one under the pointer while hovering
      const underline = (el?: HTMLElement) => {
        if (!el) return;
        const pad = 12; // the year's side padding, so the line sits under its text only
        marker.style.width = `${el.offsetWidth - pad * 2}px`;
        marker.style.transform = `translateX(${el.offsetLeft + pad}px)`;
      };
      const back = () => underline(chips[active]);
      const enters = chips.map((c) => {
        const h = () => underline(c);
        c.addEventListener('pointerenter', h);
        return h;
      });
      rail.addEventListener('pointerleave', back);
      document.fonts?.ready.then(back);
      const bands = [...root.current!.querySelectorAll<HTMLElement>('.journey-band')];
      const progress = root.current!.querySelector<HTMLElement>('.journey-progress > span')!;
      const tiles = [...root.current!.querySelectorAll<SVGSVGElement>('.journey-band .mountain')];
      const painted = tiles.map(() => '');
      const shown = new Array(milestones.length).fill(false);
      let active = -1;
      const at = { s: 0 }; // how far the pen has travelled past START
      gsap.set(cards, { autoAlpha: 0, y: 16 });

      // The paper's folds unfold and its scraps drop in as the pen passes them; a tile is repainted only when that changes
      const paper = (edge: number) => {
        const tw = tiles[0].getBoundingClientRect().width;
        tiles.forEach((svg, n) => {
          const t = bandTears[n];
          const x0 = (n % TILES) * tw;
          const k = (x: number) => Math.min(1, Math.max(0, (edge - x0 - (x * tw) / 1440) / 160));
          const fk = t.flaps.map((f) => k((f.a + f.b) / 2));
          const sk = t.scraps.map((c) => k(c.x));
          const key = [...fk, ...sk].map((v) => v.toFixed(2)).join();
          if (key === painted[n]) return;
          painted[n] = key;
          paintTear(svg, {
            ridge: t.ridge,
            flaps: t.flaps.map((f, j) => ({ ...f, depth: f.depth * springOut(fk[j]) })),
            scraps: t.scraps.map((c, j) => ({ ...c, dy: c.dy - (1 - sk[j]) * 40, rot: c.rot + (1 - sk[j]) * 60, o: Math.min(1, sk[j] * 1.5) })),
          });
        });
      };

      const draw = () => {
        const edge = START + at.s;
        gsap.set([tr, ...bands], { x: -Math.max(0, at.s - lead()) });
        progress.style.transform = `scaleX(${Math.min(1, at.s / total())})`;
        paper(edge);
        segs.forEach((s, i) => {
          const f = Math.min(1, Math.max(0, (edge - s.xs) / (s.xe - s.xs)));
          lines[i].style.strokeDashoffset = String(1 - f);
          // An undrawn segment is a zero-length dash, and its round cap still paints a dot
          lines[i].style.visibility = f > 0 ? 'visible' : 'hidden';
        });
        pts.forEach((p, i) => {
          const on = p.x < edge + 30;
          if (on === shown[i]) return;
          shown[i] = on;
          dots[i].setAttribute('r', on ? '6' : '0');
          gsap.to(tr.querySelectorAll(`[data-m="${i}"]`), { autoAlpha: on ? 1 : 0, y: on ? 0 : 16, duration: 0.5, ease: 'power3.out', stagger: 0.08, overwrite: true });
        });
        // The chip follows the newest stop drawn
        let now = 0;
        shown.forEach((on, i) => {
          if (on) now = i;
        });
        if (now !== active) {
          chips[active]?.removeAttribute('data-on');
          chips[now]?.setAttribute('data-on', '');
          // Scroll only the chip bar, never the page
          const bar = chips[now]?.parentElement;
          if (bar && chips[now]) {
            const c = chips[now].getBoundingClientRect();
            const r = bar.getBoundingClientRect();
            bar.scrollTo({ left: bar.scrollLeft + c.left - r.left - (r.width - c.width) / 2, behavior: 'smooth' });
          }
          active = now;
          underline(chips[now]);
        }
      };

      const tween = gsap.to(at, {
        s: () => total(),
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${total()}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      stRef.current = tween.scrollTrigger;
      draw();
      return () => {
        chips.forEach((c, i) => c.removeEventListener('pointerenter', enters[i]));
        rail.removeEventListener('pointerleave', back);
      };
    },
    { scope: root },
  );

  // Year chips jump the timeline to the moment that milestone is drawn
  const jump = (i: number) => {
    const st = stRef.current;
    if (!st || !lenis) return;
    const p = Math.min(1, Math.max(0, (pts[i].x - START) / total()));
    lenis.scrollTo(st.start + p * (st.end - st.start), { duration: 1.2 });
  };

  return (
    <section ref={root} id="journey" aria-label="The journey so far" className="red-bg relative h-svh overflow-hidden text-white">
      <div aria-hidden className="journey-band is-top">
        {topTears.map((t, i) => (
          <Mountain key={i} tear={t} id={`jband-t${i}`} paper={false} fill="#e8e5dc" />
        ))}
      </div>
      <div aria-hidden className="journey-band is-bottom">
        {bottomTears.map((t, i) => (
          <Mountain key={i} tear={t} id={`jband-b${i}`} paper={false} fill="#e8e5dc" />
        ))}
      </div>

      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 text-ink md:px-10">
        <span className="hidden font-hand text-[22px] text-ink/75 sm:block">@{person.short.toLowerCase()}</span>
        <BlobWord lines={['THE JOURNEY SO FAR']} label="The journey so far" tone="red" size="clamp(22px, 3.3vw, 46px)" />
        <span className="font-hand text-[20px] whitespace-nowrap text-ink/75">2010 — present · timeline</span>
      </div>

      <div ref={track} className="absolute top-1/2 left-0 -translate-y-[46%]" style={{ width: END, height: H }}>
        <svg aria-hidden width={END} height={H} className="absolute inset-0 overflow-visible">
          {segs.map((s, i) => (
            <path key={i} className="j-seg" d={s.d} pathLength={1} fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1} />
          ))}
          {pts.map((p, i) => (
            <circle key={i} className="j-dot" cx={p.x} cy={p.y} r={0} fill="#fff" />
          ))}
        </svg>

        <ol>
          {milestones.map((m, i) => {
            const p = pts[i];
            const above = i % 2 === 0;
            return (
              <li key={m.title}>
                <article data-m={i} className="journey-card" style={above ? { left: p.x - 36, bottom: H - p.y + 26 } : { left: p.x - 36, top: p.y + 26 }}>
                  {mascotFor(i) && <img src={mascotFor(i)} alt="" aria-hidden className="journey-mascot" />}
                  <p className="flex items-end gap-2.5">
                    <span className="journey-num">{i + 1}</span>
                    <BlobWord as="span" lines={[m.year]} label={m.year} tone="white" size="30px" />
                  </p>
                  <p className="mt-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase opacity-85">{m.label}</p>
                  <h3 className="mt-1 text-[19px] leading-tight font-semibold tracking-[-0.01em]">{m.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-snug opacity-90">{m.body}</p>
                </article>
                <p aria-hidden data-m={i} className="journey-note font-hand text-[20px] text-white/85" style={above ? { left: p.x + 10, top: p.y + 22 } : { left: p.x + 10, bottom: H - p.y + 22 }}>
                  {m.note}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Year rail: a hairline that fills as the pen moves, and the years as quiet handwriting; an underline slides to the current one */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-2 text-ink md:px-10">
        <div aria-hidden className="journey-progress">
          <span />
        </div>
        <div className="flex items-center gap-6">
          <div className="year-chips flex flex-1 gap-1 overflow-x-auto px-3 py-1 lg:justify-center-safe" role="group" aria-label="Jump to a year">
            {milestones.map((m, i) => (
              <button
                key={m.title}
                type="button"
                onClick={() => jump(i)}
                aria-label={`${m.year}: ${m.title}`}
                className="year-chip shrink-0 cursor-pointer px-3 py-1.5 font-hand text-[19px] leading-none whitespace-nowrap text-ink/45 transition-colors hover:text-ink data-[on]:text-ink"
              >
                {m.year}
              </button>
            ))}
            <span aria-hidden className="year-marker" />
          </div>
        </div>
      </div>
    </section>
  );
}
