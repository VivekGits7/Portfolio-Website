import { useEffect, useRef, useState } from 'react';
import { Mail, Smile } from 'lucide-react';
import { person } from '@/data/site';

type Phase = 'off' | 'boot' | 'hello' | 'card';

const GITHUB = 'M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2 0-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3';
const LINKEDIN = 'M20.4 20.5h-3.5v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3zM5.3 7.4a2 2 0 1 1 0-4.1 2 2 0 0 1 0 4.1zm1.8 13.1H3.6V9h3.5v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z';
const sparkles = [
  [-14, 12], [108, 6], [-20, 58], [114, 44], [-8, 88], [104, 82], [30, -8], [70, -10], [120, 20], [-24, 30], [50, 104], [88, 100],
];
const pixelColors = ['#ff5a3c', '#ffd23f', '#3ddc97', '#4cc9f0', '#f72585', '#fff'];

function Brand({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-3.5 fill-current">
      <path d={d} />
    </svg>
  );
}

export function Contact() {
  const [plugged, setPlugged] = useState(false);
  const [phase, setPhase] = useState<Phase>('off');
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const toggle = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (plugged) {
      setPlugged(false);
      setPhase('off');
      return;
    }
    setPlugged(true);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setPhase('card');
    const at = (ms: number, p: Phase) => timers.current.push(window.setTimeout(() => setPhase(p), ms));
    at(550, 'boot');
    at(1500, 'hello');
    at(2600, 'card');
  };

  return (
    <section id="contact" aria-labelledby="contact-h" className="red-bg relative overflow-hidden px-4 pt-20 pb-10 text-white md:pt-28">
      <h2 id="contact-h" className="text-center font-hand text-[clamp(44px,6vw,80px)] leading-none">
        Get in touch
      </h2>

      <div className="relative mx-auto mt-12 w-fit">
        {sparkles.map(([x, y], i) => (
          <span key={i} aria-hidden className="sparkle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.37) % 2.4}s` }} />
        ))}

        <div className="gadget">
          <div className="gadget-screen" aria-live="polite">
            {phase === 'boot' &&
              Array.from({ length: 16 }, (_, i) => (
                <span key={i} aria-hidden className="pixel" style={{ left: `${(i * 41) % 92}%`, top: `${(i * 23) % 30}%`, background: pixelColors[i % pixelColors.length], animationDelay: `${(i % 6) * 0.08}s` }} />
              ))}
            {phase === 'hello' && (
              <div className="grid h-full place-content-center text-center">
                <p className="font-hand text-[30px] leading-none">Play more</p>
                <p className="mt-1 text-[9px] tracking-[0.3em] text-white/60 uppercase">vivek.os booting</p>
              </div>
            )}
            {phase === 'card' && (
              <div className="flex h-full flex-col gap-1.5 p-3 text-[10px]">
                <div className="flex items-center justify-between text-[8px] tracking-[0.2em] uppercase">
                  <span className="rounded bg-[#1d3b2a] px-1.5 py-0.5 text-[#5fe39a]">● Online</span>
                  <span className="text-white/50">Contact card</span>
                </div>
                <p className="font-hand text-[24px] leading-none">{person.name}</p>
                <a href={`mailto:${person.email}`} className="rounded-md bg-white/8 px-2 py-1 ring-1 ring-white/15 hover:bg-white/15">
                  <span className="block text-[7px] tracking-[0.2em] text-white/50 uppercase">Email · tap to mail</span>
                  <span className="block truncate font-semibold">{person.email}</span>
                </a>
                <a href={person.resume} download className="rounded-md bg-brand/25 px-2 py-1 ring-1 ring-brand/50 hover:bg-brand/40">
                  <span className="block text-[7px] tracking-[0.2em] text-white/50 uppercase">Resume · tap to download</span>
                  <span className="block font-semibold">Jabalpur, India · get the CV</span>
                </a>
              </div>
            )}
          </div>

          <div className="absolute top-[60%] left-[9%] flex gap-2.5">
            <a href={person.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="gadget-btn">
              <Brand d={GITHUB} />
            </a>
            <a href={person.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="gadget-btn">
              <Brand d={LINKEDIN} />
            </a>
            <a href={`mailto:${person.email}`} aria-label="Email" className="gadget-btn">
              <Mail aria-hidden className="size-3.5" />
            </a>
          </div>
          <div aria-hidden className="absolute bottom-[15%] left-[9%] flex items-center gap-3">
            <span className="flex flex-col gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-[3px] w-10 rounded-full bg-[#7a1d0a]/70" />
              ))}
            </span>
            <Smile className="size-5 text-[#7a1d0a]/80" />
          </div>
          <span aria-hidden className="gadget-dial" />
          <span aria-hidden className="gadget-side top-[24%] h-[14%]" />
          <span aria-hidden className="gadget-side top-[42%] h-[9%]" />
          <span aria-hidden className="gadget-port" />

          <svg aria-hidden className="cable" data-on={plugged} viewBox="0 0 40 220">
            <rect x="9" y="0" width="22" height="14" rx="3" fill="#d9d9d9" />
            <rect x="5" y="12" width="30" height="34" rx="7" fill="#e2432a" />
            <circle cx="20" cy="29" r="5" fill="none" stroke="#7a1d0a" strokeWidth="1.5" />
            <path d="M20 46 L20 220" stroke="#c7321b" strokeWidth="9" />
            <path d="M20 46 L20 220" stroke="#ff7656" strokeWidth="2" strokeDasharray="4 5" />
          </svg>
        </div>
      </div>

      <div className="mt-40 flex justify-center">
        <button type="button" onClick={toggle} aria-pressed={plugged} className="rounded-full border border-white/70 px-5 py-2 font-hand text-[22px] transition-colors hover:bg-white hover:text-brand">
          {plugged ? 'unplug cable' : 'plug in cable'}
        </button>
      </div>

      <footer className="mx-auto mt-20 flex max-w-[1180px] flex-wrap justify-between gap-2 border-t border-white/25 pt-5 text-[12px] text-white/75">
        <span>
          © {new Date().getFullYear()} {person.name} · crafted by hand · 3D record player by{' '}
          <a href="https://sketchfab.com/3d-models/record-player-philips-gf-623-d8c332152d8841e8b0122bc483682434" target="_blank" rel="noreferrer" className="underline hover:text-white">
            AleixoAlonso
          </a>
          ,{' '}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline hover:text-white">
            CC BY 4.0
          </a>
        </span>
        <span className="flex gap-4">
          <a href={person.github} target="_blank" rel="noreferrer" className="hover:text-white">
            GitHub
          </a>
          <a href={person.linkedin} target="_blank" rel="noreferrer" className="hover:text-white">
            LinkedIn
          </a>
          <a href={person.resume} download className="hover:text-white">
            Resume
          </a>
        </span>
      </footer>
    </section>
  );
}
