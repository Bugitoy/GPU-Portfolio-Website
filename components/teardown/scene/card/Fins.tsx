import Face from '../Face';

// Three fin stacks (left, right, and a short one between the fans), each a row of evenly spaced fins standing
// on edge, with copper heatpipes running through them. Units are cqw.
const STACKS = [
  {
    count: 28,
    first: 5,
    last: 39.375,
    top: 3.125,
    height: 35,
    pipe: { x: 7.0312, w: 35.9375, ys: [9.8438, 20.1562, 30.4688] }
  },
  {
    count: 28,
    first: 51.875,
    last: 86.25,
    top: 3.125,
    height: 35,
    pipe: { x: 53.9062, w: 35.9375, ys: [9.8438, 20.1562, 30.4688] }
  },
  {
    count: 8,
    first: 41.25,
    last: 50,
    top: 9.375,
    height: 21.875,
    pipe: { x: 43.2812, w: 10.3125, ys: [14.8438, 25.1562] }
  }
];
const FIN_DEPTH = 5.625;
const PIPE_THICKNESS = 0.9375;

export default function Fins() {
  return (
    <div className="card-part part-fins">
      <svg className="part-svg" viewBox="0 0 580 280" style={{ transform: 'translateZ(-5.625cqw)' }}>
        <defs>
          <pattern id="fin2" width="4" height="10" patternUnits="userSpaceOnUse">
            <rect width="4" height="10" fill="#26282C" />
            <rect width="1.6" height="10" fill="#8B8E95" />
          </pattern>
        </defs>
        <rect x="48" y="20" width="224" height="224" rx="3" fill="url(#fin2)" stroke="#55585E" />
        <rect x="348" y="20" width="224" height="224" rx="3" fill="url(#fin2)" stroke="#55585E" />
        <rect x="280" y="60" width="60" height="140" fill="url(#fin2)" stroke="#55585E" />
        <rect x="48" y="122" width="224" height="10" fill="#1A1B1E" />
        <rect x="348" y="122" width="224" height="10" fill="#1A1B1E" />
      </svg>
      {STACKS.map((s, k) => {
        const gap = (s.last - s.first) / (s.count - 1);
        return [
          ...Array.from({ length: s.count }, (_, i) => (
            <Face
              key={`fin-${k}-${i}`}
              className="fin"
              w={FIN_DEPTH}
              h={s.height}
              x={s.first + i * gap}
              y={s.top}
              transform="translateZ(-2.8125cqw) rotateY(90deg)"
            />
          )),
          // each pipe is a top face and a front face
          ...s.pipe.ys.flatMap((y, i) => [
            <Face
              key={`pipe-${k}-${i}`}
              className="copper-h"
              w={s.pipe.w}
              h={PIPE_THICKNESS}
              x={s.pipe.x}
              y={y}
              transform="translateZ(-2.5312cqw)"
            />,
            <Face
              key={`pipe-${k}-${i}-front`}
              className="copper-v"
              w={s.pipe.w}
              h={PIPE_THICKNESS}
              x={s.pipe.x}
              y={y}
              transform="translateZ(-2.5312cqw) rotateX(90deg)"
            />
          ])
        ];
      })}
    </div>
  );
}
