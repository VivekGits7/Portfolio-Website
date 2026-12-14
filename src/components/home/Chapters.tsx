import { useRef } from 'react';
import { Camera } from 'lucide-react';
import { gsap, useGSAP } from '@/lib/gsap';
import { person } from '@/data/site';
import { chapters, type Chapter } from '@/data/story';
import { BlobWord } from '@/components/home/BlobWord';

const C = chapters.length;
const pad = (n: number) => String(n).padStart(2, '0');

function TitlePage() {
  return (
    <div className="page-pad items-center justify-center">
      <div className="w-[74%] bg-[#dedad0] px-[6%] py-[9%] text-center shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]">
        <p className="cq-lg font-serif italic">{person.name}</p>
        <p className="cq-xs mt-2 tracking-[0.3em] text-ink-2 uppercase">A work in progress · 2026</p>
      </div>
    </div>
  );
}

function IntroPage() {
  return (
    <div className="page-pad justify-center">
      <p className="cq-xs tracking-[0.3em] text-ink-2 uppercase">Contents</p>
      <ol className="cq-sm mt-[6%] space-y-[2.2%]">
        {chapters.map((c, i) => (
          <li key={c.title} className="flex gap-3 border-b border-dotted border-ink/20 pb-[1.2%]">
            <span className="text-brand tabular-nums">{pad(i + 1)}</span>
            <span className="font-serif italic">{c.title}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function TextPage({ c, n }: { c: Chapter; n: number }) {
  return (
    <div className="page-pad">
      <div className="mx-auto mt-[12%] grid aspect-square w-[24%] place-content-center rounded-full border border-ink/20 text-center">
        <span className="cq-lg font-serif leading-none">{pad(n)}</span>
        <span className="cq-xs mt-1 tracking-[0.25em] text-ink-2 uppercase">Chapter</span>
      </div>
      <h3 className="cq-lg mt-auto font-serif italic">{c.title}</h3>
      <p className="cq-md mt-[3%] leading-relaxed text-ink/80">{c.story}</p>
      <p className="cq-xs mt-[8%] tracking-[0.25em] text-ink-2 uppercase">{c.meta}</p>
    </div>
  );
}

function PhotoPage({ c, n }: { c: Chapter; n: number }) {
  return (
    <div className="page-pad">
      <div className="relative h-[70%] overflow-hidden rounded-[2px] bg-[#e4dfd3]">
        {c.photo ? (
          <img src={c.photo} alt={c.caption} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-[5%] grid place-content-center gap-2 rounded-[2px] border-2 border-dashed border-ink/20 text-center text-ink-2">
            <Camera aria-hidden className="mx-auto size-[max(18px,3cqw)]" strokeWidth={1.5} />
            <span className="cq-sm font-semibold">Photo coming soon</span>
            <span className="cq-xs">Add {c.hint}</span>
          </div>
        )}
      </div>
      <h4 className="cq-md mt-[5%] font-serif font-semibold">{c.caption}</h4>
      <p className="cq-sm mt-[1.5%] text-ink/75">{c.captionText}</p>
      <p className="cq-xs mt-auto flex justify-between tracking-[0.25em] text-ink-2 uppercase">
        <span>{c.meta}</span>
        <span>{pad(n)}</span>
      </p>
    </div>
  );
}

// Right page of spread s: intro, then one photo page per chapter
const right = (s: number) => (s === 0 ? <IntroPage /> : <PhotoPage c={chapters[s - 1]} n={s} />);
const left = (s: number) => (s === 0 ? <TitlePage /> : <TextPage c={chapters[s - 1]} n={s} />);

export function Chapters() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const leaves = gsap.utils.toArray<HTMLElement>('.leaf', el);
      const count = el.querySelector<HTMLElement>('.book-count')!;
      const dots = [...el.querySelectorAll<HTMLElement>('.book-dot')];
      let shown = -1;
      gsap.set(leaves, { '--ry': '0deg', '--t': 0, zIndex: (j: number) => 100 - j });
      const tl = gsap.timeline({
        defaults: { ease: 'power1.inOut', duration: 1 },
        onUpdate: () => {
          const page = Math.min(C, Math.max(1, Math.round(tl.progress() * C)));
          if (page === shown) return;
          shown = page;
          count.textContent = `${pad(page)} / ${pad(C)}`;
          dots.forEach((d, i) => d.toggleAttribute('data-on', i < page));
        },
        scrollTrigger: { trigger: el, start: 'top top', end: () => `+=${window.innerHeight * 6}`, pin: true, scrub: 0.6, anticipatePin: 1 },
      });
      leaves.forEach((leaf, j) => {
        tl.to(leaf, { '--ry': '-180deg', '--t': 1 }, j).set(leaf, { zIndex: 10 + j }, j + 0.5);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="chapters" aria-label="Ten chapters, one continuous story" className="red-bg relative flex h-svh flex-col items-center justify-center gap-5 overflow-hidden px-3">
      <BlobWord lines={['TEN CHAPTERS. ONE CONTINUOUS STORY.']} label="Ten chapters. One continuous story." tone="white" size="clamp(17px, 3vw, 42px)" />

      <div className="book" style={{ width: 'min(1040px, 94vw, calc((100svh - 250px) * 1.48))' }}>
        <div aria-hidden className="book-shell" />
        <div className="book-page left">{left(0)}</div>
        <div className="book-page right">{right(C)}</div>
        {Array.from({ length: C }, (_, j) => (
          <div key={j} className="leaf">
            <div className="face front">{right(j)}</div>
            <div className="face back">{left(j + 1)}</div>
          </div>
        ))}
        <div aria-hidden className="book-spine-shadow" />
        <span aria-hidden className="absolute -bottom-[5%] left-1/2 z-50 h-[7%] w-[1.4%] -translate-x-1/2 bg-[#b0161a] [clip-path:polygon(0_0,100%_0,100%_100%,50%_80%,0_100%)]" />
      </div>

      <div aria-hidden className="flex flex-col items-center gap-1.5 text-white">
        <div className="flex gap-1.5">
          {chapters.map((c, i) => (
            <span key={c.title} data-on={i === 0 ? '' : undefined} className="book-dot size-1.5 rounded-full bg-white/35 data-[on]:bg-white" />
          ))}
        </div>
        <span className="book-count text-[11px] tracking-[0.2em] tabular-nums">01 / {pad(C)}</span>
      </div>
    </section>
  );
}
