// One flat face of a 3D part: an absolutely placed box (see .face in world.css), sized and placed in cqw, where
// 1cqw is 6.4 world units. Values are rounded to 4 decimals, the precision the hand-placed faces use.
export const cqw = (n: number) => +n.toFixed(4) + 'cqw';

type Props = { className: string; w: number; h: number; x: number; y: number; transform: string };

export default function Face({ className, w, h, x, y, transform }: Props) {
  return (
    <div
      className={'face ' + className}
      style={{ width: cqw(w), height: cqw(h), left: cqw(x), top: cqw(y), transform }}
    />
  );
}
