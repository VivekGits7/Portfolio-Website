import { useEffect, useState } from 'react';
import { books } from '@/data/story';
import { BlobWord } from '@/components/home/BlobWord';
import { fetchCover } from '@/components/home/shelfApi';

const palette = ['#1c1c1c', '#c62d1f', '#f0c330', '#ece6d6', '#27467c', '#d9d2c2', '#0f5a4a', '#e65a2e', '#3a3a3a', '#f5f0e4', '#7b1e2a', '#1f3a57'];
const light = new Set([2, 3, 5, 9]);
const look = (i: number) => {
  const c = i % palette.length;
  return { bg: palette[c], fg: light.has(c) ? '#1a1a1a' : '#fff', h: 210 + ((i * 53) % 70), w: 30 + ((i * 17) % 16) };
};
const num = (i: number) => String(i + 1).padStart(2, '0');

export function Shelf() {
  const [active, setActive] = useState(3);
  const [covers, setCovers] = useState<Record<number, string | null>>({});

  useEffect(() => {
    if (active in covers) return;
    let live = true;
    const b = books[active];
    fetchCover(b.title, b.author).then((url) => live && setCovers((c) => ({ ...c, [active]: url })));
    return () => {
      live = false;
    };
  }, [active, covers]);

  const b = books[active];
  return (
    <section id="shelf" aria-label="The reading queue" className="red-bg px-3 pb-16 md:px-6 md:pb-24">
      <div data-reveal-group className="mx-auto max-w-[1180px] rounded-[24px] bg-cream p-5 shadow-[0_30px_60px_-30px_rgb(80_10_0/0.6)] md:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div data-reveal>
            <p className="font-hand text-[22px] text-brand">books that shaped how I think &amp; build</p>
            <BlobWord lines={['THE READING QUEUE']} label="The reading queue" tone="red" size="clamp(28px, 4.2vw, 56px)" className="blob-left" />
          </div>
          <p data-reveal className="text-[11px] tracking-[0.14em] text-ink-2 uppercase">
            Hover or tap any spine to flip the cover
          </p>
        </div>

        <div className="shelf-row mt-8 flex min-h-[300px] items-end gap-[3px] overflow-x-auto px-1 pt-4 md:justify-center">
          {books.map((book, i) => {
            const s = look(i);
            const on = i === active;
            const cover = covers[i];
            return (
              <button
                key={book.title}
                type="button"
                aria-pressed={on}
                aria-label={`${book.title} by ${book.author}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className="spine"
                style={{ width: on ? 168 : s.w, height: on ? 258 : s.h, background: s.bg, color: s.fg }}
              >
                <span className="spine-face flex flex-col items-center justify-between py-2">
                  <span className="text-[10px] font-semibold opacity-80">{num(i)}</span>
                  <span className="spine-title line-clamp-1 max-h-[78%] overflow-hidden text-[11px] font-semibold tracking-[0.02em]">{book.title}</span>
                  <span className="text-[8px] opacity-70">{book.author.split(' ').pop()}</span>
                </span>
                <span className="spine-cover overflow-hidden rounded-[2px] shadow-[6px_8px_18px_rgb(0_0_0/0.35)]">
                  {on && cover ? (
                    <img src={cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full flex-col justify-between p-3 text-left" style={{ background: s.bg, color: s.fg }}>
                      <span className="text-[10px] tracking-[0.12em] uppercase opacity-70">{book.category}</span>
                      <span className="font-serif text-[19px] leading-tight italic">{book.title}</span>
                      <span className="text-[11px] opacity-80">{book.author}</span>
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <div aria-hidden className="h-2 rounded-full bg-gradient-to-b from-[#cfc7b5] to-[#a69d8a]" />

        <p aria-live="polite" className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/10 pt-4 text-[14px]">
          <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-white">{num(active)}</span>
          <span className="text-[11px] font-semibold tracking-[0.12em] text-brand uppercase">{b.category}</span>
          <span className="font-semibold">{b.title}</span>
          <span className="text-ink-2">— {b.author}</span>
        </p>
      </div>
    </section>
  );
}
