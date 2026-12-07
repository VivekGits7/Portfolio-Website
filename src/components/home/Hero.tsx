import { person } from '@/data/site';
import portrait from '@/assets/portrait.jpg';

export function Hero() {
  return (
    <section id="top" aria-labelledby="name">
      <div className="wrap pt-6 md:pt-10">
        {/* Each word rises out of its own mask on load */}
        <h1 id="name" className="display name-size">
          {person.name.split(' ').map((w) => (
            <span key={w} className="inline-block overflow-hidden pr-[0.04em] pb-[0.08em] align-bottom md:mr-[0.17em] md:last:mr-0">
              <span data-intro="line" className="inline-block">
                {w}
              </span>
            </span>
          ))}
        </h1>

        <div data-draw-line className="mt-8 h-px origin-left bg-rule md:mt-12" />
        <dl className="mt-5 grid gap-4 text-[13px] leading-snug sm:grid-cols-3">
          {person.meta.map(([a, b], i) => (
            <div key={a} data-intro="copy" className={i === 1 ? 'sm:text-center' : i === 2 ? 'sm:text-right' : ''}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>

        <p data-intro="copy" className="mx-auto mt-16 mb-20 max-w-[22ch] text-center text-[26px] leading-[1.15] font-medium tracking-[-0.03em] [text-indent:2.6em] sm:max-w-[30ch] md:mt-24 md:mb-28 md:text-[40px]">
          [{person.intro}]
        </p>
      </div>

      {/* Portrait sits on a band the colour of its own backdrop */}
      <div className="bg-band">
        <img
          src={portrait}
          alt="Portrait of Vivek Vishwakarma in a grey blazer"
          width={1014}
          height={1014}
          className="mx-auto block aspect-square w-full max-w-[680px] [mask-composite:intersect] [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent),linear-gradient(transparent,#000_14%)]"
        />
      </div>
    </section>
  );
}
