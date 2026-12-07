import { stack } from '@/data/site';

export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-h" className="wrap pb-28 md:pb-40">
      <div className="grid gap-10 md:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 id="stack-h" className="display text-[clamp(56px,7vw,96px)]">
            Stack
          </h2>
          <p className="mt-5 max-w-[30ch] text-[15px] leading-relaxed text-ink-2">The tools I reach for, grouped by the job they do. Open any group to see the list.</p>
        </div>
        <div>
          {stack.map(([title, body], i) => (
            <details key={title} className="acc border-b border-rule" open={i === 0}>
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-[19px] font-medium tracking-[-0.02em] md:text-[21px]">
                {title}
                <span aria-hidden className="sign relative size-3.5 shrink-0" />
              </summary>
              <p className="max-w-[60ch] pb-7 text-[15px] leading-relaxed text-ink-2">{body}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
