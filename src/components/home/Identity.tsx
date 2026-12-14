import { useEffect, useRef, type CSSProperties } from 'react';
import { useLenis } from 'lenis/react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { person } from '@/data/site';
import { slides, type Slide } from '@/data/story';
import { BlobWord } from '@/components/home/BlobWord';
import { hash, wordEm } from '@/components/home/blobGlyphs';
import { Mountain, arriving, leaving, paintTear } from '@/components/home/Mountain';
import { handTorn, type Tear } from '@/components/home/mountainData';

const N = slides.length;
// One hand-torn cutout per slide, all on the same grid so they morph into each other
const slideTears: Tear[] = slides.map((_, i) => handTorn(i));
// How far below our default resting height each tear's crate spot sits, as a share of the hill height
const drop = (t: Tear) => (t.ridge[Math.floor(t.ridge.length / 2)] - 48) / 420;
// Biggest size that still fits both halves plus the mascot gap across the screen; sides are equal width
const wordSize = (word: string[]) => {
  const em = Math.max(...word.map((l) => 2 * Math.max(...l.split('|').map(wordEm))));
  return `min(${word.length > 2 ? '14vh' : '20vh'}, calc((90vw - var(--word-gap)) / ${em.toFixed(2)}))`;
};

function SlideLayer({ s, i }: { s: Slide; i: number }) {
  const paper = s.tone === 'paper';
  return (
    <div className={`slide ${paper ? 'sheet-bg' : 'red-bg'}`} data-slide={i}>
      <div className="slide-word">
        <div className="relative">
          <p className={`kicker font-hand text-[clamp(18px,1.9vw,28px)] ${paper ? 'text-ink/75' : 'text-white/90'}`}>{s.kicker}</p>
          <BlobWord lines={s.word} label={s.label} tone={paper ? 'red' : 'white'} size={wordSize(s.word)} gap="var(--word-gap)" />
        </div>
      </div>
      <Mountain tear={slideTears[i]} id={`mtn-${i}`} paper={paper} fill={paper ? '#ea3120' : '#e8e5dc'} />
      <div className="slide-mascot" style={{ '--drop': drop(slideTears[i]) } as CSSProperties}>
        <span className="mascot-shadow" />
        <img src={s.mascot} alt={s.alt} width={828} height={1200} decoding="async" fetchPriority={i === 0 ? 'high' : 'low'} />
      </div>
      <div className={`slide-tags font-hand text-[clamp(16px,1.7vw,24px)] ${paper ? 'text-white' : 'text-ink'}`}>
        <ul className="flex flex-wrap justify-center gap-x-[0.9em]">
          {s.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Identity() {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  const intro = useRef(false);
  const nextCard = useRef<() => void>(undefined);

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  useGSAP(
    (_, contextSafe) => {
      // A plain reload opens on the intro, like the reference; deep links (#journey) keep their target.
      // Through ScrollTrigger, which otherwise writes the browser's "auto" back on every refresh.
      if (!window.location.hash) {
        ScrollTrigger.clearScrollMemory('manual');
        window.scrollTo(0, 0);
      }
      const el = root.current!;
      const safe = contextSafe!;
      const layers = gsap.utils.toArray<HTMLElement>('.slide', el);
      const head = el.querySelector<HTMLElement>('.id-head')!;
      const next = el.querySelector<HTMLElement>('.id-next')!;
      const loader = el.querySelector<HTMLElement>('.loader')!;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const parts = (L: HTMLElement) => ({
        chars: [...L.querySelectorAll<HTMLElement>('.blob-ch')],
        lines: [...L.querySelectorAll<HTMLElement>('.blob-line')],
        kicker: L.querySelector<HTMLElement>('.kicker')!,
        tags: L.querySelector<HTMLElement>('.slide-tags')!,
        img: L.querySelector<HTMLImageElement>('.slide-mascot img')!,
        shadow: L.querySelector<HTMLElement>('.mascot-shadow')!,
        mtn: L.querySelector<SVGElement>('.mountain')!,
      });
      type Parts = ReturnType<typeof parts>;

      gsap.set(layers, { autoAlpha: 0, zIndex: 1 });
      gsap.set(layers[0], { autoAlpha: 1, zIndex: 2 });
      let cur = 0;
      let tl: gsap.core.Timeline | undefined;

      // Text rises up from just below, line by line, kicker first, tags last
      const textIn = (t: gsap.core.Timeline, p: Parts, at: number) =>
        t
          .fromTo([p.kicker, ...p.lines], { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.09 }, at)
          .fromTo(p.tags, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out' }, at + 0.25);
      // Mascot appears from his centre: starts crunched, fills out to his shape as he fades in, in step with the text
      const mascotIn = (t: gsap.core.Timeline, p: Parts, at: number) =>
        t
          .fromTo(p.img, { autoAlpha: 0, scaleX: 0.9, scaleY: 0.72, y: 0, filter: 'none', transformOrigin: '50% 50%' }, { autoAlpha: 1, duration: 0.5, ease: 'power1.out' }, at)
          .to(p.img, { keyframes: { scaleX: [0.9, 1.03, 1], scaleY: [0.72, 1.02, 1] }, duration: 1, ease: 'power1.out' }, at)
          .fromTo(p.shadow, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 1, ease: 'power2.out' }, at);

      // The new tear's pieces come out once it has settled: folds unfold from the edge, scraps drop in and land
      const comeOut = (t: gsap.core.Timeline, ps: Parts[], B: Tear, at: number) => {
        const ar = arriving(B);
        const g = { k: 0 };
        t.to(g, { k: 1, duration: 0.4, ease: 'back.out(1.5)', onStart: () => ps.forEach((p) => paintTear(p.mtn, ar(0))), onUpdate: () => ps.forEach((p) => paintTear(p.mtn, ar(g.k))) }, at);
      };

      // Reshape the slides' torn paper from one cutout to another: the old pieces ride the moving edge and fold away,
      // then the new ones come out once it settles
      const morph = (t: gsap.core.Timeline, ps: Parts[], A: Tear, B: Tear, at: number) => {
        const lv = leaving(A, B);
        const o = { k: 0 };
        t.to(o, { k: 1, duration: 0.9, ease: 'power3.inOut', onUpdate: () => ps.forEach((p) => paintTear(p.mtn, lv(o.k))) }, at);
        comeOut(t, ps, B, at + 0.9);
      };

      const go = safe((to: number) => {
        if (to === cur) return;
        tl?.progress(1).kill();
        const fi = cur;
        const from = layers[cur];
        const L = layers[to];
        const a = parts(from);
        const b = parts(L);
        head.dataset.tone = next.dataset.tone = slides[to].tone;
        cur = to;
        gsap.set(from, { zIndex: 1 });
        gsap.set(L, { zIndex: 2 });
        gsap.set(b.chars, { autoAlpha: 1 });
        if (reduce) {
          gsap.set(from, { autoAlpha: 0 });
          gsap.set(L, { autoAlpha: 1 });
          return;
        }
        tl = gsap.timeline({ onComplete: () => void gsap.set(from, { autoAlpha: 0 }) });
        // Old slide drifts up and fades, keeping the motion going upward
        tl.to([a.kicker, ...a.lines, a.tags], { autoAlpha: 0, y: -40, duration: 0.35, ease: 'power2.in', stagger: 0.03 }, 0)
          .to(a.img, { autoAlpha: 0, scale: 0.96, duration: 0.3, ease: 'power2.in' }, 0)
          .to(a.shadow, { autoAlpha: 0, duration: 0.3 }, 0)
          // New colour washes over while both slides' torn paper morphs into the new cutout, so only the colour changes
          .set([b.kicker, ...b.lines, b.tags, b.img, b.shadow], { autoAlpha: 0 }, 0)
          .fromTo(L, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power1.inOut' }, 0.1);
        morph(tl, [a, b], slideTears[fi], slideTears[to], 0.05);
        textIn(tl, b, 0.3);
        mascotIn(tl, b, 0.3);
      });

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: () => `+=${window.innerHeight * (N - 1) * 0.8}`,
        pin: true,
        anticipatePin: 1,
        onUpdate: (s) => {
          if (!intro.current) go(Math.min(N - 1, Math.floor(s.progress * N)));
        },
      });

      // The corner arrow steps to the middle of the next card's stretch of scroll; past the last card, on down the page
      nextCard.current = () => {
        const k = cur + 1;
        lenisRef.current?.scrollTo(k < N ? st.start + ((k + 0.5) / N) * (st.end - st.start) : st.end + 2, { duration: 1.1 });
      };

      // Intro: only on a fresh visit at the top of the page
      if (reduce || window.scrollY > 10) {
        gsap.set(loader, { display: 'none' });
        return;
      }
      intro.current = true;
      // The page never waits for the intro: any scroll, touch or key just plays the rest of it fast
      let t: gsap.core.Timeline | undefined;
      let hurry = false;
      const rush = () => {
        hurry = true;
        t?.timeScale(6);
      };
      const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
      inputs.forEach((e) => window.addEventListener(e, rush, { passive: true, once: true }));
      const p0 = parts(layers[0]);
      const dot = loader.querySelector<HTMLElement>('.loader-dot')!;
      const lchars = [...loader.querySelectorAll<HTMLElement>('.blob-ch')];
      gsap.set([...p0.chars, p0.kicker, p0.tags, p0.img, p0.shadow, head, next, ...lchars], { autoAlpha: 0 });
      gsap.set(p0.mtn, { yPercent: 100 });
      const pulse = gsap.to(dot, { scale: 1.35, duration: 0.55, repeat: -1, yoyo: true, ease: 'sine.inOut' });

      let alive = true;
      const run = safe(() => {
        if (!alive) return;
        pulse.kill();
        const centre = (n: Element) => {
          const r = n.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height };
        };
        // Measure everything at rest: loader letters, the final word, the dot
        const rest = lchars.map(centre);
        const final = p0.chars.map(centre);
        const d = centre(dot);
        const mid = window.innerWidth / 2;
        const first = lchars[0].getBoundingClientRect().left;
        const sweep = 1.1;
        // Letters land scattered behind the dot: tilted, nudged, a little uneven in size
        gsap.set(lchars, { y: () => gsap.utils.random(-40, 40), rotation: () => gsap.utils.random(-25, 25), scale: () => gsap.utils.random(0.75, 1.1) });

        t = gsap.timeline({
          onComplete: () => {
            intro.current = false;
            gsap.set(loader, { display: 'none' });
            go(Math.min(N - 1, Math.floor(st.progress * N)));
          },
        });
        if (hurry) t.timeScale(6);
        t.to(dot, { scale: 1, x: first - d.x - 40, duration: 0.45, ease: 'power2.inOut' })
          .to(dot, { x: window.innerWidth - d.x + 30, duration: sweep * 1.25, ease: 'none' })
          .fromTo(lchars, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, stagger: sweep / lchars.length }, '<+0.08')
          // Converge into a jumble at the centre
          .to(lchars, { x: (k) => mid - rest[k].x + gsap.utils.random(-40, 40), y: () => gsap.utils.random(-30, 30), rotation: () => gsap.utils.random(-35, 35), scale: 0.95, duration: 0.45, ease: 'power2.in', stagger: 0.015 }, '-=0.2')
          // Burst out into the PORT / FOLIO block
          .to(lchars, { x: (k) => final[k].x - rest[k].x, y: (k) => final[k].y - rest[k].y, scale: (k) => final[k].h / rest[k].h, rotation: 0, duration: 0.6, ease: 'power3.out', stagger: 0.02 })
          .set(p0.chars, { autoAlpha: 1 })
          .set(lchars, { autoAlpha: 0 })
          .to([head, next], { autoAlpha: 1, duration: 0.5 })
          .to(p0.mtn, { yPercent: 0, duration: 0.8, ease: 'power3.out' }, '<');
        const at = t.duration() - 0.4;
        mascotIn(t, p0, at);
        paintTear(p0.mtn, arriving(slideTears[0])(0));
        comeOut(t, [p0], slideTears[0], at + 0.2);
        t.fromTo(p0.kicker, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out' }, at).fromTo(
          p0.tags,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          at + 0.25,
        );
      });

      Promise.all([document.fonts.ready, p0.img.decode().catch(() => undefined), new Promise((r) => setTimeout(r, 700))]).then(run);
      return () => {
        alive = false;
        intro.current = false;
        inputs.forEach((e) => window.removeEventListener(e, rush));
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" aria-label="Introduction" className="identity relative h-svh overflow-hidden">
      {slides.map((s, i) => (
        <SlideLayer key={s.label} s={s} i={i} />
      ))}

      <div aria-hidden className="loader absolute inset-0 z-30 grid place-items-center">
        <BlobWord as="p" lines={['portfolio']} label="Portfolio" tone="red" size="min(8vw, 13vh)" seed={hash(slides[0].word.join('|'))} className="[&_.blob-ch]:mx-[0.12em]" />
        <span className="loader-dot absolute top-1/2 left-1/2 -mt-[9px] -ml-[9px]" />
      </div>

      <header data-tone="paper" className="id-head absolute inset-x-0 top-0 z-20 px-5 pt-5 md:px-10 md:pt-7">
        <div className="mx-auto flex max-w-[560px] items-center gap-4">
          <span className="rule flex-1" />
          <h1 className="font-hand text-[clamp(22px,2.4vw,32px)] leading-none">{person.name}</h1>
          <span className="rule flex-1" />
        </div>
      </header>

      <button type="button" data-tone="paper" onClick={() => nextCard.current?.()} aria-label="Next card" className="id-next absolute right-5 bottom-[clamp(12px,2.6vh,26px)] z-20 flex items-end gap-1.5 md:right-10">
        <span className="font-hand text-[clamp(18px,1.6vw,22px)] leading-none">scroll</span>
        <svg aria-hidden viewBox="0 0 24 64" width="16" height="44" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3c-1.4 11 1.6 22-.4 34-.8 7 .8 14 .4 22" />
          <path d="M4.5 49.5c3 3 5.5 6.5 7.5 10 2-4 4.6-7.2 7.6-10.4" />
        </svg>
      </button>
    </section>
  );
}
