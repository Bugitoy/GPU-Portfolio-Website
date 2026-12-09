'use client';

import { useState } from 'react';

// A block of 8 threads averaging one tile of 8 cells, the way a block reduction works underneath: every value goes to
// shared memory, then each round half of the remaining threads add in a partner's value, with a barrier between rounds
// so nobody reads a value that hasn't been written yet. The course draws cub::BlockReduce the same way, as a model;
// the real one is cleverer (it uses warp shuffles), but the shape of the work is this.

const VALS = [12, 15, 9, 20, 14, 11, 17, 6];
const P = VALS.length;

// shared: what the shared array holds (null: not written yet); live: how many leading entries still matter
type Step = {
  title: string;
  text: string;
  shared: (number | null)[];
  live: number;
  active: number[];
  stride?: number;
  sync?: boolean;
};

function build(): Step[] {
  const s: Step[] = [
    {
      title: 'registers',
      text: 'Each thread has loaded one cell of the tile into a register. Other threads can’t see a register, and shared memory holds nothing yet.',
      shared: Array(P).fill(null),
      live: 0,
      active: []
    }
  ];
  const sh = [...VALS];
  s.push({
    title: 'store, then __syncthreads()',
    text: 'Every thread writes its value into shared memory, which the whole block can see. Then a barrier: no thread goes on until all 8 have written.',
    shared: [...sh],
    live: P,
    active: [0, 1, 2, 3, 4, 5, 6, 7],
    sync: true
  });
  for (let stride = P / 2; stride >= 1; stride /= 2) {
    const active = Array.from({ length: stride }, (_, i) => i);
    for (const i of active) sh[i] += sh[i + stride];
    s.push({
      title: `stride ${stride}, then __syncthreads()`,
      text:
        stride > 1
          ? `Threads 0 to ${stride - 1} each add the value ${stride} places along to their own. The other ${P - stride} threads wait at the barrier; the dimmed values are still there, but nothing reads them again.`
          : 'Thread 0 adds the last pair. Three rounds for 8 values: a block of 256 needs eight.',
      shared: [...sh],
      live: stride,
      active,
      stride,
      sync: stride > 1
    });
  }
  s.push({
    title: 'the result',
    text: `Only thread 0 holds the sum, ${sh[0]}, which is why the kernel checks threadIdx.x == 0 before it writes. The tile’s average is ${sh[0]} / 8 = ${sh[0] / P}.`,
    shared: [...sh],
    live: 1,
    active: [0]
  });
  return s;
}
const STEPS = build();

const CW = 72,
  X0 = 70,
  W = X0 + P * CW + 10,
  H = 176;
const cx = (i: number) => X0 + i * CW + CW / 2;

export function ReduceSteps() {
  const [k, setK] = useState(0);
  const st = STEPS[k];

  return (
    <figure className="bp-chart cu-reduce">
      <h4>A block reduction, round by round</h4>
      <p className="bc-sub">8 threads average one tile · step through it</p>
      <div className="cu-heat-bar">
        <button type="button" className="rt-btn" onClick={() => setK((v) => Math.max(0, v - 1))} disabled={k === 0}>
          ← Back
        </button>
        <button
          type="button"
          className="rt-btn"
          onClick={() => setK((v) => Math.min(STEPS.length - 1, v + 1))}
          disabled={k === STEPS.length - 1}
        >
          Next →
        </button>
        <span className="cu-steps">
          {k + 1} / {STEPS.length} · {st.title}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${st.title}. ${st.text}`}>
        <defs>
          <marker id="cu-red-h" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="var(--accent)" />
          </marker>
        </defs>
        <text className="ax" x={0} y={34}>
          thread
        </text>
        <text className="ax" x={0} y={72}>
          register
        </text>
        <text className="ax" x={0} y={146}>
          shared
        </text>
        {VALS.map((v, i) => {
          const on = st.active.includes(i);
          return (
            <g key={i}>
              <text x={cx(i)} y={34} textAnchor="middle" className={on ? 'cu-red-t on' : 'cu-red-t'}>
                {i}
              </text>
              <rect x={cx(i) - 24} y={50} width={48} height={32} className="cu-red-reg" />
              <text x={cx(i)} y={71} textAnchor="middle" className="vl">
                {v}
              </text>
              <rect
                x={cx(i) - 24}
                y={124}
                width={48}
                height={32}
                className={['cu-red-sh', st.shared[i] === null && 'empty', i >= st.live && 'stale', on && k > 1 && 'on']
                  .filter(Boolean)
                  .join(' ')}
              />
              <text x={cx(i)} y={145} textAnchor="middle" className={i >= st.live ? 'vl stale' : 'vl'}>
                {st.shared[i] ?? ''}
              </text>
            </g>
          );
        })}
        {k === 1 &&
          VALS.map((_, i) => (
            <line key={i} x1={cx(i)} x2={cx(i)} y1={84} y2={120} stroke="var(--accent)" markerEnd="url(#cu-red-h)" />
          ))}
        {st.stride &&
          st.active.map((i) => {
            const a = cx(i + st.stride!),
              b = cx(i);
            return (
              <path
                key={i}
                d={`M${a},${122} C${a},${100} ${b},${100} ${b + 6},${120}`}
                fill="none"
                stroke="var(--accent)"
                strokeWidth={1.5}
                markerEnd="url(#cu-red-h)"
              />
            );
          })}
        {st.sync && (
          <g>
            <line x1={X0} x2={W - 10} y1={166} y2={166} className="cu-red-sync" />
            <text x={W - 12} y={176} textAnchor="end" className="ax">
              __syncthreads()
            </text>
          </g>
        )}
      </svg>
      <p className="cu-read" role="status">
        {st.text}
      </p>
    </figure>
  );
}
