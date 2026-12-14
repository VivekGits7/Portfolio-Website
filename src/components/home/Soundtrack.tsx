import { Component, lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Track } from '@/data/story';
import { music } from '@/data/music';
import { BlobWord } from '@/components/home/BlobWord';

// three.js is heavy, so the 3D deck is its own chunk, loaded once the section is close
const Turntable3D = lazy(() => import('@/components/home/Turntable3D'));

// Cover art when the track has one, a generated cover otherwise
const art = (d: Track): CSSProperties =>
  d.cover
    ? { backgroundImage: `url("${d.cover}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : {
        background: `radial-gradient(circle at 30% 28%, hsl(${d.hue} 95% 72%), transparent 55%), conic-gradient(from 40deg, hsl(${d.hue} 80% 42%), hsl(${d.hue + 50} 75% 28%), hsl(${d.hue + 10} 85% 50%), hsl(${d.hue} 80% 42%))`,
      };

type Sound = { ctx: AudioContext; tone: BiquadFilterNode[]; vol: GainNode[] };

export function Soundtrack() {
  const [current, setCurrent] = useState<Track>(music[0]);
  const [armDown, setArmDown] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [drag, setDrag] = useState<{ d: Track; x: number; y: number; over: boolean } | null>(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const sound = useRef<Sound | null>(null);
  // Tone L, Tone R, Vol L, Vol R, each 0 to 1, set by the knobs on the deck
  const knobs = useRef([0.5, 0.5, 0.8, 0.8]);
  const dragged = useRef(false);

  // Load the 3D deck once the section is close, and only render frames while it is on screen
  useEffect(() => {
    const el = deck.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting);
        if (e.isIntersecting) setNear(true);
      },
      { rootMargin: '400px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const at = music.indexOf(current);

  // Knobs turn into sound: volume per channel, and tone cuts the treble like the real deck
  const applyKnobs = () => {
    const s = sound.current;
    if (!s) return;
    const [toneL, toneR, volL, volR] = knobs.current;
    s.tone[0].frequency.value = 600 * 2 ** (toneL * 5);
    s.tone[1].frequency.value = 600 * 2 ** (toneR * 5);
    s.vol[0].gain.value = volL;
    s.vol[1].gain.value = volR;
  };
  const knob = (i: number, v: number) => {
    knobs.current[i] = v;
    applyKnobs();
  };

  // Web Audio needs a click first, so the sound chain is built on the first play.
  // The audio source is set only here: React setting it too would reload the file and cancel play().
  const play = (track: Track, restart = false) => {
    const a = audio.current;
    if (!a || !track.src) return;
    if (a.getAttribute('src') !== track.src) a.src = track.src;
    else if (restart) a.currentTime = 0;
    if (!sound.current) {
      const ctx = new AudioContext();
      const src = ctx.createMediaElementSource(a);
      // Mono files are spread to both channels so each knob has something to work on
      const stereo = Object.assign(ctx.createGain(), { channelCount: 2, channelCountMode: 'explicit', channelInterpretation: 'speakers' });
      const split = ctx.createChannelSplitter(2);
      const merge = ctx.createChannelMerger(2);
      const tone = [0, 1].map(() => Object.assign(ctx.createBiquadFilter(), { type: 'lowpass' as const }));
      const vol = [0, 1].map(() => ctx.createGain());
      src.connect(stereo).connect(split);
      [0, 1].forEach((ch) => {
        split.connect(tone[ch], ch);
        tone[ch].connect(vol[ch]).connect(merge, 0, ch);
      });
      merge.connect(ctx.destination);
      sound.current = { ctx, tone, vol };
      applyKnobs();
    }
    sound.current.ctx.resume();
    // AbortError only means another disc went on before this one started
    a.play().catch((e: DOMException) => e.name !== 'AbortError' && setArmDown(false));
  };

  // Put a disc on the platter and drop the needle
  const spin = (d: Track) => {
    setCurrent(d);
    setProgress(0);
    setArmDown(true);
    play(d, true);
  };

  // The tonearm is the play button: on the record plays, back on its rest pauses
  const arm = (down: boolean) => {
    setArmDown(down);
    if (down) play(current);
    else audio.current?.pause();
  };

  // Turning the record by hand jumps through the song
  const scrub = (seconds: number) => {
    const a = audio.current;
    if (a && a.duration) a.currentTime = Math.min(Math.max(a.currentTime + seconds, 0), a.duration - 0.5);
  };

  const overDeck = (x: number, y: number) => {
    const r = deck.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  // Mouse drag a disc onto the deck. Touch and keyboard use a plain click instead.
  const startDrag = (d: Track) => (e: ReactPointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    e.preventDefault();
    const x0 = e.clientX;
    const y0 = e.clientY;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      moved = true;
      document.documentElement.style.cursor = 'grabbing';
      setDrag({ d, x: ev.clientX, y: ev.clientY, over: overDeck(ev.clientX, ev.clientY) });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      document.documentElement.style.cursor = '';
      setDrag(null);
      dragged.current = moved;
      if (moved && overDeck(ev.clientX, ev.clientY)) spin(d);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  const clickDisc = (d: Track) => {
    // A drag ends in a click too; only a real click should play
    if (dragged.current) dragged.current = false;
    else spin(d);
  };

  // A track without a file still spins, silently
  const spinning = current.src ? playing : armDown;
  const flat = <FlatDeck disc={current} spinning={spinning} />;

  return (
    <section id="soundtrack" aria-label="My soundtrack" className="red-bg px-3 pb-16 md:px-6 md:pb-24">
      <div data-reveal-group className="mx-auto max-w-[1180px] rounded-[24px] bg-cream p-5 shadow-[0_30px_60px_-30px_rgb(80_10_0/0.6)] md:p-10">
        <div data-reveal>
          <p className="font-hand text-[22px] text-brand">on heavy rotation while building</p>
          <BlobWord lines={['MY SOUNDTRACK']} label="My soundtrack" tone="red" size="clamp(28px, 4.2vw, 56px)" className="blob-left" />
        </div>

        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
          <div data-reveal className="min-w-0">
            <div ref={deck} className="deck relative">
              {near ? (
                <Fallback to={flat}>
                  <Suspense fallback={flat}>
                    <Turntable3D
                      disc={current}
                      spinning={spinning}
                      armDown={armDown}
                      progress={progress}
                      incoming={drag?.over ? drag.d : null}
                      active={active}
                      onArm={arm}
                      onScrub={scrub}
                      knobs={knobs.current}
                      onKnob={knob}
                    />
                  </Suspense>
                </Fallback>
              ) : (
                flat
              )}
            </div>
          </div>

          <div data-reveal className="min-w-0">
            <ScrollRow label={`CD collection · ${music.length} discs`} hint="Drag a disc onto the deck">
              {music.map((d, i) => (
                <li key={`${d.title}-${d.artist}`} className="w-[84px] shrink-0">
                  <button
                    type="button"
                    onPointerDown={startDrag(d)}
                    onClick={() => clickDisc(d)}
                    aria-label={`Play ${d.title} by ${d.artist}`}
                    className={`cd block w-full cursor-grab transition-[translate,opacity] hover:-translate-y-1 ${i === at ? 'ring-2 ring-brand ring-offset-2 ring-offset-cream' : ''} ${drag?.d === d ? 'opacity-30' : ''}`}
                    style={art(d)}
                  />
                  <p className="mt-2 truncate text-center text-[11px] font-semibold">{d.title}</p>
                  <p className="truncate text-center text-[10px] text-ink-2">{d.artist}</p>
                </li>
              ))}
            </ScrollRow>
          </div>
        </div>
      </div>

      <audio
        ref={audio}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setArmDown(false)}
        onTimeUpdate={(e) => {
          const a = e.currentTarget;
          if (a.duration) setProgress(a.currentTime / a.duration);
        }}
      />

      {drag && (
        <span
          aria-hidden
          className={`vinyl pointer-events-none fixed z-50 size-28 -translate-x-1/2 -translate-y-1/2 transition-[scale,opacity] duration-200 ${drag.over ? 'scale-50 opacity-0' : ''}`}
          style={{ left: drag.x, top: drag.y }}
        >
          <span className="vinyl-label" style={art(drag.d)} />
        </span>
      )}
    </section>
  );
}

// A row that scrolls sideways, with arrows for people on a mouse wheel
function ScrollRow({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  const by = (dir: number) => list.current?.scrollBy({ left: dir * list.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-3 text-[11px] tracking-[0.12em] uppercase">
        <span className="font-semibold">{label}</span>
        <span className="flex items-center gap-1">
          {hint && <span className="mr-2 hidden tracking-normal text-ink-2 normal-case sm:inline">{hint}</span>}
          <button type="button" aria-label={`Scroll ${label} back`} onClick={() => by(-1)} className="grid size-7 place-items-center rounded-full bg-ink/5 hover:bg-ink/10">
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" aria-label={`Scroll ${label} forward`} onClick={() => by(1)} className="grid size-7 place-items-center rounded-full bg-ink/5 hover:bg-ink/10">
            <ChevronRight className="size-4" />
          </button>
        </span>
      </div>
      <ul ref={list} className="cd-row mt-3 flex gap-4 overflow-x-auto px-1 pt-2 pb-2">
        {children}
      </ul>
    </div>
  );
}

// No WebGL or the model failed to load: keep the flat deck instead of a broken section
class Fallback extends Component<{ to: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.to : this.props.children;
  }
}

// The flat CSS deck: shown while the 3D one loads
function FlatDeck({ disc, spinning }: { disc: Track; spinning: boolean }) {
  return (
    <div className="tt" data-playing={spinning}>
      <div className="tt-platter">
        <div className="tt-record">
          <div className="tt-label" style={art(disc)}>
            {!disc.cover && <span className="max-w-[80%] text-[clamp(8px,1vw,13px)] leading-none font-bold text-white">{disc.title}</span>}
          </div>
        </div>
      </div>
      <svg aria-hidden className="tt-arm" viewBox="0 0 100 250">
        <defs>
          <linearGradient id="tt-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f4f4f4" />
            <stop offset="1" stopColor="#8a8a8a" />
          </linearGradient>
        </defs>
        <rect x="64" y="0" width="16" height="16" rx="3" fill="#2b2b2b" />
        <circle cx="72" cy="32" r="17" fill="url(#tt-metal)" stroke="#555" />
        <path d="M72 32 L71 150 Q69 192 42 214" fill="none" stroke="#c9a24a" strokeWidth="5" strokeLinecap="round" />
        <path d="M72 32 L71 150 Q69 192 42 214" fill="none" stroke="#f4dc9a" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="27" y="206" width="22" height="13" rx="2" fill="#2b2b2b" transform="rotate(38 38 212)" />
      </svg>
    </div>
  );
}
