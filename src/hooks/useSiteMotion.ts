import type { RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';

// Reveal states, ported from Glider
const HIDDEN = { autoAlpha: 0, y: 28, filter: 'blur(8px)' };
const SHOWN = { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.5, ease: 'power3.out', overwrite: true, clearProps: 'filter,transform' };

// Page intro: nav drops in, the name rises word by word, then the copy
function intro(root: HTMLElement) {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  const add = (sel: string, vars: gsap.TweenVars, at: number) => {
    const els = root.querySelectorAll(sel);
    if (els.length) tl.from(els, vars, at);
  };
  add('[data-intro="nav"] > *', { autoAlpha: 0, y: -8, duration: 0.6, stagger: 0.08 }, 0.1);
  add('[data-intro="line"]', { yPercent: 105, duration: 1.1, ease: 'expo.out', stagger: 0.09 }, 0.15);
  add('[data-intro="copy"]', { ...HIDDEN, y: 14, duration: 1, stagger: 0.1, clearProps: 'filter,transform' }, 0.35);
  tl.timeScale(1.6);

  // Any input fast-forwards
  const ff = () => {
    tl.timeScale(4);
    off();
  };
  const evs = ['wheel', 'pointerdown', 'keydown', 'touchstart'] as const;
  const off = () => evs.forEach((e) => window.removeEventListener(e, ff));
  evs.forEach((e) => window.addEventListener(e, ff, { passive: true }));
  return off;
}

// Scroll driven reveals
function reveals() {
  // Groups stagger by horizontal position, so a row reads left to right
  gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
    const box = group.getBoundingClientRect();
    gsap.utils.toArray<HTMLElement>(group.querySelectorAll('[data-reveal]')).forEach((el) => {
      const delay = box.width > 0 ? ((el.getBoundingClientRect().left - box.left) / box.width) * 0.12 : 0;
      gsap.set(el, HIDDEN);
      ScrollTrigger.create({ trigger: el, start: 'top 94%', once: true, onEnter: () => gsap.to(el, { ...SHOWN, delay }) });
    });
  });

  // Rules draw across
  gsap.utils.toArray<HTMLElement>('[data-draw-line]').forEach((el) => {
    gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 96%', once: true } });
  });
}

// All page motion, off when the user asks for reduced motion
export function useSiteMotion(root: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const off = root.current ? intro(root.current) : undefined;
        reveals();
        document.fonts?.ready.then(() => ScrollTrigger.refresh());
        return () => off?.();
      });
      return () => mm.revert();
    },
    { scope: root },
  );
}
