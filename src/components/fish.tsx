import type { CSSProperties } from 'react';

import { random } from '@/lib/random';

type Vars = CSSProperties & Record<`--${string}`, string | number>;

/** The outline of one fish of the app icon, nose to the right. */
export const FISH_PATH =
  'M18 0C10-10-6-10-14 0L-24-8L-21 0L-24 8L-14 0C-6 10 10 10 18 0Z';

/** Defined once per page; every <Fish> refers to it. */
export function FishSymbol() {
  return (
    <svg className="defs" aria-hidden="true">
      <symbol id="fish" viewBox="-24 -9 42 18">
        <path d={FISH_PATH} />
      </symbol>
    </svg>
  );
}

export function Fish({ className = '', style }: { className?: string; style?: Vars }) {
  return (
    <svg className={`fish ${className}`} style={style} aria-hidden="true">
      <use href="#fish" />
    </svg>
  );
}

/** The app icon without its square: five teal fish and a gold one. */
export function Mark({ className = '' }: { className?: string }) {
  return (
    <svg className={`mark ${className}`} viewBox="-68 -68 136 136" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} className={a === 300 ? 'gold' : undefined} style={{ '--a': `${a}deg` } as Vars}>
          <path d={FISH_PATH} transform={`rotate(${a}) translate(46 0) rotate(90) scale(.95)`} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Radius, fish and seconds per turn. The lanes overlap and turn at different
 * speeds, so the fish overtake each other.
 */
const LANES = [
  { r: 326, n: 5, s: 62 },
  { r: 344, n: 6, s: 84 },
  { r: 362, n: 6, s: 71 },
  { r: 380, n: 7, s: 96 },
  { r: 396, n: 7, s: 78 },
  { r: 412, n: 7, s: 108 },
  { r: 430, n: 7, s: 88 },
  { r: 446, n: 6, s: 101 },
  { r: 462, n: 6, s: 81 },
  { r: 478, n: 5, s: 115 },
];

/**
 * The shoal that circles the app window. It is drawn twice, once behind the
 * window and once in front of it, and CSS clips each copy to its half: both
 * run the same animation, so a fish leaves one copy where it enters the other.
 */
export function Shoal({ side }: { side: 'back' | 'front' }) {
  const next = random(11);
  return (
    <div className={`shoal ${side}`} aria-hidden="true">
      <div className="plane">
        {LANES.map((lane, l) => (
          <div key={l} className="lane" style={{ '--s': `${lane.s}s` } as Vars}>
            {Array.from({ length: lane.n }, (_, i) => {
              // Fish bunch up instead of spacing themselves evenly.
              const a = (360 / lane.n) * i + (next() - 0.5) * 52 + l * 37;
              const gold = l === 4 && i === 3;
              return (
                <Fish
                  key={i}
                  className={gold ? 'gold' : ''}
                  style={{
                    '--a': `${a.toFixed(1)}deg`,
                    '--r': `${(lane.r + (next() - 0.5) * 24).toFixed(0)}px`,
                    '--k': (gold ? 1.7 : 0.85 + next() * 0.75).toFixed(2),
                    '--d': `${(next() * 0.9).toFixed(2)}s`,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
