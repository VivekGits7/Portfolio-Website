import { useCallback, useEffect, useRef } from 'react';
import { useLenis } from 'lenis/react';
import type Lenis from 'lenis';

// Minimal scroll indicator that replaces the browser's scrollbar (hidden in index.css); follows Lenis' smooth scroll
export function ScrollBar() {
  const thumb = useRef<HTMLDivElement>(null);
  const update = useCallback(({ progress, limit }: Lenis) => {
    const el = thumb.current;
    if (!el) return;
    const vh = window.innerHeight;
    const h = Math.max(36, (vh * vh) / (limit + vh));
    el.style.height = `${h}px`;
    el.style.transform = `translateY(${(progress || 0) * (vh - h)}px)`;
  }, []);
  const lenis = useLenis(update);

  useEffect(() => {
    if (!lenis) return;
    const fit = () => update(lenis);
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [lenis, update]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-y-1 right-1 z-[60] w-[3px]">
      <div ref={thumb} className="w-full rounded-full bg-ink/40" />
    </div>
  );
}
