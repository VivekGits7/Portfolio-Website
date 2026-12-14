import { ArrowUpRight } from 'lucide-react';
import { person } from '@/data/site';

const cols = [
  ['On the home page', [['Work', '/#built'], ['Journey', '/#journey'], ['Story', '/#chapters']]],
  ['Elsewhere', [['GitHub', person.github], ['LinkedIn', person.linkedin]]],
  ['Live products', [['Kalaax', 'https://kalaax.com/en'], ['Parakh AI', 'https://www.parakh-ai.com'], ['Mentify AI', 'https://www.mentify-ai.com']]],
] as const;

export function Footer() {
  return (
    <footer id="contact" className="overflow-hidden bg-wash">
      <div className="wrap pt-20 md:pt-28">
        <div className="grid gap-12 md:grid-cols-[1fr_1.9fr]">
          <div>
            <p className="max-w-[16ch] text-[26px] leading-[1.15] font-medium tracking-[-0.03em]">Have a product that needs AI in production?</p>
            <a href={`mailto:${person.email}`} className="mt-6 inline-block bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ox">
              Email me
            </a>
          </div>

          <div>
            <a href={`mailto:${person.email}`} className="display inline-flex items-center gap-[0.1em] text-[clamp(26px,4.6vw,58px)] break-all hover:text-ox">
              {person.email}
              <ArrowUpRight aria-hidden className="size-[0.8em] shrink-0" strokeWidth={2.25} />
            </a>
            <nav aria-label="Footer" className="mt-14 grid grid-cols-2 gap-10 text-[13px] sm:grid-cols-3">
              {cols.map(([head, items]) => (
                <div key={head}>
                  <p className="text-ink-2">{head}</p>
                  <ul className="mt-4 space-y-3 font-medium">
                    {items.map(([label, href]) => (
                      <li key={label}>
                        <a href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })} className="hover:underline">
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-20 flex flex-wrap justify-between gap-2 border-t border-ink/10 pt-6 text-[12px] text-ink-2">
          <span>Jabalpur, India</span>
          <span>© {new Date().getFullYear()} {person.name}</span>
        </div>

        <p aria-hidden className="display name-size mt-8 -mb-[0.05em] md:whitespace-nowrap">
          {person.name}
        </p>
      </div>
    </footer>
  );
}
