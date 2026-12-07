import { ArrowUpRight } from 'lucide-react';
import { projects, type Project } from '@/data/site';

// Two columns, the right one dropped down, like the reference grid
const left = projects.filter((_, i) => i % 2 === 0);
const right = projects.filter((_, i) => i % 2 === 1);

function Card({ p, tall }: { p: Project; tall: boolean }) {
  return (
    <article data-reveal className="group">
      <a href={`/work/${p.slug}`} className="block">
        {/* With a screenshot the panel grows to fit it; without one it keeps the fixed shape */}
        <div className={`relative flex flex-col justify-between bg-wash p-6 transition-colors duration-300 group-hover:bg-ox group-hover:text-paper md:p-8 ${p.image ? '' : tall ? 'aspect-[10/9.5]' : 'aspect-[10/8]'}`}>
          <i aria-hidden className="panel-grid absolute inset-0 transition-opacity group-hover:opacity-0" />
          <div className="relative flex items-start justify-between gap-4 text-[13px]">
            <span>{p.what}</span>
            <span className="shrink-0 text-ink-2 transition-colors group-hover:text-paper/70">{p.kind}</span>
          </div>
          {p.image && (
            <img
              src={p.image}
              alt={`${p.name} screenshot`}
              loading="lazy"
              className={`relative my-8 w-full object-cover object-top shadow-[0_1px_2px_rgb(0_0_0/0.08),0_12px_32px_-12px_rgb(0_0_0/0.25)] transition-transform duration-500 group-hover:scale-[1.02] ${tall ? 'aspect-[4/3]' : 'aspect-[16/10]'}`}
            />
          )}
          <div className="relative">
            <p className="display text-[clamp(44px,6.4vw,88px)]">{p.figure}</p>
            <p className="mt-4 max-w-[38ch] text-[15px] leading-snug text-ink-2 transition-colors group-hover:text-paper/80">{p.caption}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="inline-flex items-center gap-1 text-[17px] font-semibold tracking-[-0.02em] group-hover:underline">
            {p.name}
            <ArrowUpRight aria-hidden className="size-4" />
          </h3>
          <p className="text-[13px] text-ink-2">{p.tags.join('  |  ')}</p>
        </div>
      </a>
    </article>
  );
}

export function Work() {
  return (
    <section id="work" aria-labelledby="work-h" className="wrap py-24 md:py-36">
      <div className="mx-auto max-w-[560px] text-center">
        <h2 id="work-h" className="display text-[clamp(48px,7vw,96px)]">
          Selected work
        </h2>
        <p className="mt-6 text-[15px] leading-relaxed text-ink-2">
          Eight products I built or led, from client marketplaces to my own open-source app. Each one is live or was piloted with real users.
        </p>
      </div>

      <div data-reveal-group className="mt-16 grid gap-x-8 gap-y-14 md:mt-24 md:grid-cols-2">
        <div className="flex flex-col gap-14 md:gap-20">
          {left.map((p, i) => (
            <Card key={p.name} p={p} tall={i % 2 === 1} />
          ))}
        </div>
        <div className="flex flex-col gap-14 md:gap-20 md:pt-28">
          {right.map((p, i) => (
            <Card key={p.name} p={p} tall={i % 2 === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
