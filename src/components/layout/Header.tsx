import { person } from '@/data/site';

const links = [
  ['Work', '/#work'],
  ['Experience', '/#experience'],
  ['Stack', '/#stack'],
] as const;

export function Header() {
  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur-sm">
      <nav data-intro="nav" aria-label="Main" className="wrap flex h-[72px] items-center justify-between">
        <a href="/#top" className="text-[22px] font-semibold tracking-[-0.04em]">
          {person.short}
        </a>
        <ul className="hidden gap-9 text-sm md:flex">
          {links.map(([label, href]) => (
            <li key={href}>
              <a href={href} className="underline-offset-4 hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <a href={person.resume} download className="border border-ink px-4 py-2.5 text-sm font-medium transition-colors hover:bg-ink hover:text-paper">
            Resume
          </a>
          <a href="#contact" className="bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ox">
            Contact
          </a>
        </div>
      </nav>
    </header>
  );
}
