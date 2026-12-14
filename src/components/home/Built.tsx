import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, useGSAP } from '@/lib/gsap';
import { projects } from '@/data/site';

// Where each floating thumbnail sits around the headline: left %, top %, max width px, tilt, parallax speed
const layout: Record<string, [number, number, number, number, number]> = {
  kalaax: [5, 9, 270, -6, 1.2],
  'dinevoiceai': [40, 3, 170, -3, 1.5],
  'parakh-ai': [70, 6, 250, 5, 0.8],
  blenndo: [83, 40, 190, 7, 1.3],
  'mentify-ai': [3, 57, 230, 4, 0.9],
  'jan-seva': [25, 74, 180, -5, 1.4],
  'sonak-saarthi': [49, 81, 170, 4, 0.7],
  glider: [65, 63, 250, -4, 1.1],
};

export function Built() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const card = root.current!.querySelector('.built-card');
        gsap.from(card, { y: 140, scale: 0.96, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 35%', scrub: 0.6 } });
        gsap.utils.toArray<HTMLElement>('.thumb', root.current).forEach((t) => {
          gsap.fromTo(t, { yPercent: 40 * Number(t.dataset.speed) }, { yPercent: -60 * Number(t.dataset.speed), ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'center top', scrub: true } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="built" aria-labelledby="built-h" className="red-bg px-3 pt-16 pb-20 md:px-6 md:pt-24 md:pb-28">
      <div className="built-card mx-auto max-w-[1180px] overflow-hidden rounded-[28px] bg-white text-ink">
        <div className="relative grid h-[min(88svh,780px)] place-items-center overflow-hidden">
          {projects.map((p) => {
            const [l, t, w, r, s] = layout[p.slug] ?? [50, 50, 180, 0, 1];
            return (
              <div
                key={p.slug}
                aria-hidden
                data-speed={s}
                className="thumb"
                style={{ left: `${l}%`, top: `${t}%`, width: `clamp(96px, ${w / 13}vw, ${w}px)`, rotate: `${r}deg` }}
              >
                {p.image ? (
                  <img src={p.image} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover" />
                ) : (
                  <div className="grid aspect-[16/10] w-full place-content-center bg-ink p-3 text-center text-white">
                    <span className="text-[clamp(14px,2vw,26px)] leading-none font-semibold tracking-[-0.04em] text-brand">{p.figure}</span>
                    <span className="mt-1 text-[clamp(9px,0.9vw,12px)] opacity-80">{p.name}</span>
                  </div>
                )}
              </div>
            );
          })}
          <div className="relative z-10 px-6 text-center">
            <h2 id="built-h" className="text-[clamp(48px,8.4vw,124px)] leading-[0.92] font-semibold tracking-[-0.055em]">
              Things I've
              <br />
              Built.
            </h2>
            <p className="mx-auto mt-5 max-w-[34ch] text-[15px] leading-relaxed text-ink-2 md:text-[17px]">
              AI products running in production, for clients in India, Germany, Egypt and the UAE, plus a few of my own.
            </p>
          </div>
        </div>

        <ul className="grid gap-3 p-3 sm:grid-cols-2 md:gap-4 md:p-6">
          {projects.map((p) => (
            <li key={p.slug}>
              <a href={`/work/${p.slug}`} className="group flex h-full flex-col rounded-2xl border border-rule bg-wash/60 p-5 transition-colors hover:border-ink md:p-6">
                <span className="flex items-center justify-between text-[12px] text-ink-2">
                  {p.kind}
                  <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <span className="mt-3 text-[24px] leading-none font-semibold tracking-[-0.03em]">{p.name}</span>
                <span className="mt-1.5 text-[14px] text-ink-2">{p.what}</span>
                <span className="mt-5 flex items-baseline gap-3">
                  <span className="shrink-0 text-[28px] font-semibold tracking-[-0.04em] text-brand">{p.figure}</span>
                  <span className="line-clamp-2 text-[13px] leading-snug text-ink-2">{p.caption}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
