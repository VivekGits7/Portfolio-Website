import { experience } from '@/data/site';

export function Experience() {
  return (
    <section id="experience" aria-labelledby="exp-h" className="wrap pb-24 md:pb-36">
      <h2 id="exp-h" className="display text-center text-[clamp(56px,11vw,150px)]">
        Experience
      </h2>
      <div className="mt-10 flex justify-between border-t border-rule pt-4 text-[13px] md:mt-14">
        <span>2021</span>
        <span>Now</span>
      </div>

      <div className="mt-12 md:mt-20">
        {experience.map((e) => (
          <article key={e.title} className="grid gap-6 border-b border-rule py-12 first:pt-0 md:grid-cols-[1fr_1.6fr] md:gap-10 md:py-16">
            <div>
              <h3 className="text-[22px] font-semibold tracking-[-0.025em]">{e.title}</h3>
              <p className="mt-1 text-[15px]">{e.role}</p>
              <p className="mt-1 text-[13px] text-ink-2">{e.when}</p>
            </div>
            <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
              <p className="max-w-[60ch] text-[15px] leading-relaxed text-ink-2">{e.body}</p>
              <ul className="space-y-2.5 text-[13px]">
                {e.list.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
