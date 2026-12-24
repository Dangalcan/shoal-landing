import { random } from '@/lib/random';

const WIDTH = 1600;

/** A depth contour across the page: irregular, like a coastline, not a sine wave. */
function contour(seed: number, height: number): string {
  const next = random(seed);
  const steps = 9;
  const points = Array.from({ length: steps + 1 }, (_, i) => [
    (WIDTH / steps) * i,
    height * (0.12 + next() * 0.76),
  ]);
  let d = `M0 ${points[0][1].toFixed(0)}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const reach = (x1 - x0) * (0.38 + next() * 0.2);
    d += `C${(x0 + reach).toFixed(0)} ${y0.toFixed(0)} ${(x1 - reach).toFixed(0)} ${y1.toFixed(0)} ${x1.toFixed(0)} ${y1.toFixed(0)}`;
  }
  return `${d}V${height}H0Z`;
}

/** The three steps of colour between one depth and the next. */
export function Edge({ seed }: { seed: number }) {
  return (
    <div className="edge" aria-hidden="true">
      {[150, 104, 58].map((height, i) => (
        <svg key={height} viewBox={`0 0 ${WIDTH} ${height}`} preserveAspectRatio="none" style={{ height }}>
          <path d={contour(seed * 10 + i, height)} />
        </svg>
      ))}
    </div>
  );
}

/** Closed depth lines around a shoal, as a nautical chart draws them. */
export function Isobaths({ seed = 5, levels = 14 }: { seed?: number; levels?: number }) {
  const next = random(seed);
  const waves = [2, 3, 4, 5, 7].map((k) => ({ k, a: (0.26 / k) * (0.6 + next()), p: next() * 6.283 }));
  const ring = (level: number) => {
    const base = 90 + level * 74;
    const points = Array.from({ length: 48 }, (_, i) => {
      const t = (i / 48) * 2 * Math.PI;
      const bend = waves.reduce((sum, w) => sum + w.a * Math.cos(w.k * t + w.p + level * 0.13), 1);
      return [Math.cos(t) * base * bend * 1.35, Math.sin(t) * base * bend];
    });
    const at = (i: number) => points[(i + 48) % 48];
    const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const start = mid(at(-1), at(0));
    return (
      `M${start.map((v) => v.toFixed(0)).join(' ')}` +
      points
        .map((p, i) => `Q${p.map((v) => v.toFixed(0)).join(' ')} ${mid(p, at(i + 1)).map((v) => v.toFixed(0)).join(' ')}`)
        .join('') +
      'Z'
    );
  };
  return (
    <svg className="isobaths" viewBox="-1000 -700 2000 1400" aria-hidden="true">
      {Array.from({ length: levels }, (_, i) => (
        <path key={i} d={ring(i)} />
      ))}
    </svg>
  );
}
