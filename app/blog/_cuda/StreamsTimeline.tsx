'use client';

import { useState } from 'react';
import { STREAMS, type Seg } from './data';

// The simulator's main loop (copy the grid to the CPU, write it to disk, run 750 steps; three times), drawn to scale
// from one measured run of each version. Every bar is a real start and end time from my laptop. "First 12 ms" zooms
// in on the start, where pageable and pinned memory differ.

const LANES: { id: Seg[0]; label: string }[] = [
  { id: 'cpu', label: 'CPU' },
  { id: 'copy', label: 'Copy engine' },
  { id: 'gpu', label: 'GPU compute' }
];
const W = 720,
  L = 104,
  R = 12,
  LANE = 34,
  T = 8;
const H = T + LANES.length * LANE + 30;
const FULL = 870;
const ZOOM = 12;

const NOTES: Record<string, string> = {
  sync: 'Every Thrust call waits for the GPU to finish before it returns. So the steps run one after another: while the CPU writes to disk the GPU sits idle, and while the GPU computes the CPU waits.',
  cub: 'CUB only queues the 750 steps and returns straight away, so the CPU writes the previous result to disk while the GPU computes. The disk write has disappeared behind the compute.',
  pageable:
    'The copy to the CPU now goes into its own stream, after a quick copy into a spare GPU buffer so the compute can carry on with the grid. But zoom in: the compute still waits for the copy, because ordinary (pageable) memory makes the copy synchronous.',
  pinned:
    'With the destination in pinned memory, the copy really is asynchronous: zoom in and the copy runs under the start of the compute. On this run that takes about 6 ms off each write step, small beside 230 ms of compute.'
};

export function StreamsTimeline() {
  const [id, setId] = useState('cub');
  const [zoom, setZoom] = useState(false);
  const v = STREAMS.find((s) => s.id === id)!;
  const span = zoom ? ZOOM : FULL;
  const x = (ms: number) => L + (Math.min(ms, span) / span) * (W - L - R);
  const ticks = zoom ? [0, 2, 4, 6, 8, 10, 12] : [0, 200, 400, 600, 800];
  const base = STREAMS[0].total;

  return (
    <figure className="bp-chart cu-tl bp-wide">
      <h4>Overlapping the work: four versions of the simulator loop</h4>
      <p className="bc-sub">One measured run of each, drawn to scale · hover a bar for its times</p>
      <div className="cu-heat-bar">
        <div className="gp-seg" role="group" aria-label="Version">
          {STREAMS.map((s) => (
            <button key={s.id} type="button" aria-pressed={s.id === id} onClick={() => setId(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="gp-seg" role="group" aria-label="Time range">
          <button type="button" aria-pressed={!zoom} onClick={() => setZoom(false)}>
            Whole run
          </button>
          <button type="button" aria-pressed={zoom} onClick={() => setZoom(true)}>
            First 12 ms
          </button>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${v.label}: ${v.total.toFixed(0)} ms in all. ${NOTES[id]}`}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid" x1={x(t)} x2={x(t)} y1={T} y2={T + LANES.length * LANE} />
            <text className="ax" x={x(t)} y={H - 8} textAnchor="middle">
              {t} ms
            </text>
          </g>
        ))}
        {LANES.map((lane, li) => (
          <text key={lane.id} className="ax" x={0} y={T + li * LANE + LANE / 2 + 4}>
            {lane.label}
          </text>
        ))}
        {v.segs
          .filter((s) => s[2] < span)
          .map((s, i) => {
            const li = LANES.findIndex((l) => l.id === s[0]);
            const x0 = x(s[2]),
              x1 = Math.max(x(s[3]), x0 + 1.5);
            const small = s[1] === 'copy to buffer';
            return (
              <g key={i} className={`cu-tl-seg ${s[0]}${small ? ' small' : ''}`}>
                <title>{`${s[1]}: ${s[2].toFixed(2)} → ${s[3].toFixed(2)} ms (${(s[3] - s[2]).toFixed(2)} ms)`}</title>
                <rect x={x0} y={T + li * LANE + 5} width={x1 - x0} height={LANE - 10} />
                {x1 - x0 > s[1].length * 6.6 + 8 && (
                  <text x={x0 + 6} y={T + li * LANE + LANE / 2 + 4}>
                    {s[1]}
                  </text>
                )}
              </g>
            );
          })}
        {!zoom && (
          <g>
            <line className="cu-tl-end" x1={x(v.total)} x2={x(v.total)} y1={T - 4} y2={T + LANES.length * LANE + 4} />
          </g>
        )}
      </svg>
      <p className="cu-read" role="status">
        <b>{v.total.toFixed(0)} ms</b> in all
        {id !== 'sync' && <>, {(base - v.total).toFixed(0)} ms less than the synchronous version on this run</>}.{' '}
        {NOTES[id]}
      </p>
    </figure>
  );
}
