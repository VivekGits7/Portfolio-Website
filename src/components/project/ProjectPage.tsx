import { useEffect } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { person, projects, type Project } from '@/data/site';

export function ProjectPage({ p }: { p: Project }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length];

  useEffect(() => {
    document.title = `${p.name}, ${person.name}`;
  }, [p]);

  return (
    <article aria-labelledby="project-h">
      <div className="wrap pt-6 md:pt-10">
        <a data-intro="copy" href="/#built" className="inline-flex items-center gap-1.5 text-[13px] text-ink-2 hover:text-ink">
          <ArrowLeft aria-hidden className="size-3.5" />
          All work
        </a>

        <h1 id="project-h" className="display mt-8 text-[clamp(56px,11vw,150px)]">
          <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <span data-intro="line" className="inline-block">
              {p.name}
            </span>
          </span>
        </h1>

        <div data-draw-line className="mt-8 h-px origin-left bg-rule md:mt-12" />
        <dl className="mt-5 grid gap-4 text-[13px] leading-snug sm:grid-cols-3">
          <div data-intro="copy">
            <dt>{p.what}</dt>
            <dd className="text-ink-2">{p.kind}</dd>
          </div>
          <div data-intro="copy" className="sm:text-center">
            <dt>Focus</dt>
            <dd className="text-ink-2">{p.tags.join(', ')}</dd>
          </div>
          <div data-intro="copy" className="sm:text-right">
            <dt>Live</dt>
            <dd>
              {p.link ? (
                <a href={p.link.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-ink-2 underline-offset-4 hover:text-ink hover:underline">
                  {p.link.label}
                  <ArrowUpRight aria-hidden className="size-3.5" />
                </a>
              ) : (
                <span className="text-ink-2">Not public</span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      {p.image && (
        <div data-reveal-group className="wrap mt-16 md:mt-24">
          <div data-reveal className="relative bg-wash p-4 sm:p-8 md:p-14">
            <i aria-hidden className="panel-grid absolute inset-0" />
            <img src={p.image} alt={`${p.name} screenshot`} className="relative w-full shadow-[0_1px_2px_rgb(0_0_0/0.08),0_24px_48px_-20px_rgb(0_0_0/0.3)]" />
          </div>
        </div>
      )}

      <div data-reveal-group className="wrap grid gap-14 py-20 md:grid-cols-[1fr_1.4fr] md:gap-20 md:py-32">
        <div data-reveal>
          <p className="display text-[clamp(56px,8vw,112px)]">{p.figure}</p>
          <p className="mt-5 max-w-[34ch] text-[17px] leading-snug text-ink-2">{p.caption}</p>
        </div>

        <div data-reveal>
          <h2 className="text-[13px] text-ink-2">What I built</h2>
          <ul className="mt-5 border-t border-rule">
            {p.built.map((b) => (
              <li key={b} className="border-b border-rule py-4 text-[17px] leading-snug tracking-[-0.01em]">
                {b}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {p.notes?.length ? (
        <div data-reveal-group className="wrap pb-20 md:pb-32">
          <h2 data-reveal className="display text-[clamp(40px,5.6vw,72px)]">
            Notes
          </h2>
          <div className="mt-12 grid gap-12 md:mt-16">
            {p.notes.map((n) => (
              <section key={n.heading} data-reveal className="grid gap-4 border-t border-rule pt-6 md:grid-cols-[1fr_1.4fr] md:gap-20">
                <h3 className="text-[20px] font-semibold tracking-[-0.02em]">{n.heading}</h3>
                <p className="text-[17px] leading-relaxed whitespace-pre-line text-ink-2">{n.body}</p>
              </section>
            ))}
          </div>
        </div>
      ) : null}

      <a href={`/work/${next.slug}`} className="group block border-t border-rule">
        <div className="wrap flex items-end justify-between gap-6 py-14 md:py-20">
          <div>
            <p className="text-[13px] text-ink-2">Next project</p>
            <p className="display mt-3 text-[clamp(40px,6vw,88px)] group-hover:text-ox">{next.name}</p>
          </div>
          <ArrowUpRight aria-hidden className="mb-2 size-10 shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-ox md:size-14" strokeWidth={1.5} />
        </div>
      </a>
    </article>
  );
}
