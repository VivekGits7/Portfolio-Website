import { useId, useMemo, type ElementType } from 'react';
import { BODY, glyph, hash, wordEm, type Fill } from '@/components/home/blobGlyphs';

type Tone = 'red' | 'white';
const INK: Record<Tone, string> = { red: '#ea3120', white: '#ffffff' };
const BG: Record<Tone, string> = { red: '#e8e5dc', white: '#ea3120' };

type Props = {
  lines: string[];
  label: string;
  tone: Tone;
  size: string;
  bg?: string;
  seed?: number;
  gap?: string;
  as?: ElementType;
  className?: string;
};

const fillOf = (f: Fill, tone: Tone, bg: string) => (f === 'solid' ? INK[tone] : f === 'empty' ? bg : `url(#bp-${tone}-${f})`);
const round = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

// One letter: misregistered print shadow, crisp outline, paper inside, riso blobs masked to the letter
function Letter({ ch, seed, tone, bg, stretch = 1 }: { ch: string; seed: number; tone: Tone; bg: string; stretch?: number }) {
  const id = `bm${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const g = useMemo(() => glyph(ch, seed), [ch, seed]);
  if (!g) return <span className="blob-ch">{ch}</span>;
  const ink = INK[tone];
  return (
    <span className="blob-ch" style={{ width: `${((g.w + 2) / 16) * stretch}em` }}>
      <svg viewBox={`-1 -1 ${g.w + 2} 16`} preserveAspectRatio={stretch === 1 ? undefined : 'none'} style={{ rotate: `${g.tilt}deg`, translate: `0 ${g.lift}em` }}>
        <defs>
          <mask id={id} maskUnits="userSpaceOnUse" x={-2} y={-2} width={g.w + 4} height={18}>
            <path d={g.body} stroke="#fff" strokeWidth={BODY - 0.1} {...round} />
          </mask>
        </defs>
        <g filter="url(#bp-wobble)">
          <path d={g.body} stroke={ink} strokeOpacity={0.35} strokeWidth={BODY + 0.55} transform="translate(0.35 0.3)" {...round} />
          <path d={g.body} stroke={ink} strokeWidth={BODY + 0.55} {...round} />
          <path d={g.body} stroke={bg} strokeWidth={BODY} {...round} />
          <g mask={`url(#${id})`}>
            {g.blobs.map((b, k) => (
              <path key={k} d={b.d} fill={fillOf(b.fill, tone, bg)} stroke={ink} strokeWidth={0.16} />
            ))}
          </g>
        </g>
      </svg>
    </span>
  );
}

// Big riso-style blob word; every letter is its own element so it can be animated alone.
// A "|" in a line marks where the mascot sits: it becomes a gap of width `gap`.
export function BlobWord({ lines, label, tone, size, bg = BG[tone], seed, gap, as: Tag = 'h2', className = '' }: Props) {
  const base = seed ?? hash(lines.join('|'));
  // Every half of a split word is stretched to this width, so the word reads as one solid block
  const widest = Math.max(0, ...lines.flatMap((l) => (l.includes('|') ? l.split('|').map(wordEm) : [])));
  let n = 0;
  return (
    <Tag aria-label={label} className={`blob-word ${className}`} style={{ fontSize: size }}>
      {lines.map((line) => {
        const chars = (part: string, stretch = 1) =>
          [...part].map((ch, i) =>
            ch === ' ' ? <span key={i} className="blob-gap" /> : <Letter key={i} ch={ch} seed={base + n++ * 7919} tone={tone} bg={bg} stretch={stretch} />,
          );
        // Stretch a half so it matches the widest half of the word (letter boxes overlap by 0.12em each)
        const fit = (part: string) => {
          const k = part.replace(/ /g, '').length;
          return Math.min(1.6, (widest + 0.12 * k) / (wordEm(part) + 0.12 * k));
        };
        const [left, right] = line.split('|');
        // Split lines are a 3-column grid with equal sides, so the gap stays dead centre under the mascot
        return right !== undefined && gap ? (
          <span key={line} aria-hidden className="blob-line blob-line-split">
            <span className="blob-half justify-self-end">{chars(left, fit(left))}</span>
            <span className="blob-split" style={{ width: gap }} />
            <span className="blob-half justify-self-start">{chars(right, fit(right))}</span>
          </span>
        ) : (
          <span key={line} aria-hidden className="blob-line">
            {chars(line.replace('|', ''))}
          </span>
        );
      })}
    </Tag>
  );
}

// Riso textures shared by every blob word; rendered once on the page
export function BlobDefs() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <defs>
        {/* Region in each letter's own units, wide enough for the outline, print shadow and wobble; a box-relative region clipped them flat */}
        <filter id="bp-wobble" filterUnits="userSpaceOnUse" x="-6" y="-6" width="40" height="28">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={2} seed={3} />
          <feDisplacementMap in="SourceGraphic" scale="0.7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {(Object.keys(INK) as Tone[]).map((t) => (
          <g key={t}>
            <pattern id={`bp-${t}-vl`} width="0.6" height="1" patternUnits="userSpaceOnUse">
              <rect width="0.28" height="1" fill={INK[t]} />
            </pattern>
            <pattern id={`bp-${t}-hl`} width="1" height="0.6" patternUnits="userSpaceOnUse">
              <rect width="1" height="0.26" fill={INK[t]} />
            </pattern>
            <pattern id={`bp-${t}-dots`} width="0.62" height="0.62" patternUnits="userSpaceOnUse">
              <circle cx="0.31" cy="0.31" r="0.16" fill={INK[t]} />
            </pattern>
            <pattern id={`bp-${t}-check`} width="1.2" height="1.2" patternUnits="userSpaceOnUse">
              <rect width="0.6" height="0.6" fill={INK[t]} />
              <rect x="0.6" y="0.6" width="0.6" height="0.6" fill={INK[t]} />
            </pattern>
          </g>
        ))}
      </defs>
    </svg>
  );
}
