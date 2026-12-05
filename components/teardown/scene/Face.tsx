// One flat face of a 3D part: an absolutely placed box (see .face in world.css), sized and placed in cqw.

// cqw per world unit: the world is 640 units across and 100cqw wide (exact in binary, so products stay exact)
export const CQW_PER_UNIT = 0.15625;

// A length in cqw, rounded to 4 decimals with ties to even, the rounding the hand-placed values were made with.
export function cqw(n: number): string {
  const q = n * 1e4;
  const f = Math.floor(q);
  const tie = Math.abs(q - f - 0.5) < 1e-6;
  const k = tie ? (f % 2 === 0 ? f : f + 1) : Math.round(q);
  return k === 0 ? '0' : k / 1e4 + 'cqw';
}

type Props = {
  className: string;
  w: number;
  h: number;
  x: number;
  y: number;
  transform: string;
  background?: string;
};

export default function Face({ className, w, h, x, y, transform, background }: Props) {
  return (
    <div
      className={className ? 'face ' + className : 'face'}
      style={{ width: cqw(w), height: cqw(h), left: cqw(x), top: cqw(y), transform, background }}
    />
  );
}
