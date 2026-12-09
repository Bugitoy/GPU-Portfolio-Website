'use client';

import { useState } from 'react';

// Blocks, threads and the elements they cover, at a size that fits on screen. Three ways to launch the same work:
// enough blocks to cover every element (ceil_div), the integer-division mistake the course warns about, and a fixed
// two blocks with a grid-stride loop. Pick a thread to see its index worked out.

type Mode = 'ceil' | 'floor' | 'stride';
const HUES = ['#7daa2f', '#338ced', '#e76624', '#c49cf5', '#5fd0c0', '#e8c27a'];
const hue = (b: number) => HUES[b % HUES.length];

export function ThreadGrid() {
  const [n, setN] = useState(22);
  const [bs, setBs] = useState(8);
  const [mode, setMode] = useState<Mode>('ceil');
  const [pick, setPick] = useState<[number, number]>([1, 3]);

  const grid = mode === 'ceil' ? Math.ceil(n / bs) : mode === 'floor' ? Math.floor(n / bs) : 2;
  const stride = bs * grid;
  const [pb, pt] = pick[0] < grid && pick[1] < bs ? pick : [0, 0];
  const gi = pb * bs + pt;

  // who handles element k: one element per thread, or every stride-th element in the loop
  const owner = (k: number): [number, number] | null => {
    if (mode === 'stride') {
      const g = k % stride;
      return [Math.floor(g / bs), g % bs];
    }
    return k < grid * bs ? [Math.floor(k / bs), k % bs] : null;
  };
  const mine = (k: number) => {
    const o = owner(k);
    return !!o && o[0] === pb && o[1] === pt;
  };
  const handled = Array.from({ length: n }, (_, k) => k).filter(mine);
  const uncovered = mode === 'floor' ? n - grid * bs : 0;

  return (
    <figure className="bp-chart cu-tg bp-wide">
      <h4>Threads, blocks and the grid</h4>
      <p className="bc-sub">Pick a thread · change the size and the launch</p>
      <div className="cu-tg-controls">
        <label className="cu-range">
          <span>n, elements</span>
          <input type="range" min={1} max={40} value={n} onChange={(e) => setN(Number(e.target.value))} />
          <output>{n}</output>
        </label>
        <div className="gp-seg" role="group" aria-label="Threads per block">
          <span>blockDim.x</span>
          {[4, 8].map((b) => (
            <button key={b} type="button" aria-pressed={bs === b} onClick={() => setBs(b)}>
              {b}
            </button>
          ))}
        </div>
        <div className="gp-seg" role="group" aria-label="How many blocks">
          <span>Blocks</span>
          <button type="button" aria-pressed={mode === 'ceil'} onClick={() => setMode('ceil')}>
            ceil_div(n, {bs})
          </button>
          <button type="button" aria-pressed={mode === 'floor'} onClick={() => setMode('floor')}>
            n / {bs}
          </button>
          <button type="button" aria-pressed={mode === 'stride'} onClick={() => setMode('stride')}>
            2, with a loop
          </button>
        </div>
      </div>

      <code className="cu-tg-launch">
        {`kernel<<<${mode === 'ceil' ? `ceil_div(${n}, ${bs})` : mode === 'floor' ? `${n} / ${bs}` : '2'}, ${bs}>>>(…); `}
        <span>
          {'// '}
          {grid} block{grid === 1 ? '' : 's'} × {bs} threads = {grid * bs} threads for {n} elements
        </span>
      </code>

      <p className="gp-label">The grid: gridDim.x = {grid}</p>
      {grid === 0 ? (
        <p className="cu-note warn">
          {n} / {bs} rounds down to 0: no blocks, no threads, and nothing gets done.
        </p>
      ) : (
        <div className="cu-tg-blocks">
          {Array.from({ length: grid }, (_, b) => (
            <div key={b} className="cu-tg-block" style={{ borderColor: hue(b) }}>
              <span className="k" style={{ color: hue(b) }}>
                blockIdx.x = {b}
              </span>
              <div className="ts">
                {Array.from({ length: bs }, (_, t) => {
                  const i = b * bs + t;
                  const idle = mode !== 'stride' && i >= n;
                  const on = b === pb && t === pt;
                  return (
                    <button
                      key={t}
                      type="button"
                      className={['t', idle && 'idle', on && 'on'].filter(Boolean).join(' ')}
                      style={on ? { background: hue(b), borderColor: hue(b) } : undefined}
                      aria-pressed={on}
                      aria-label={`Block ${b}, thread ${t}`}
                      onClick={() => setPick([b, t])}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="gp-label">The data: {n} elements</p>
      <div className="cu-tg-data">
        {Array.from({ length: n }, (_, k) => {
          const o = owner(k);
          return (
            <span
              key={k}
              className={['e', !o && 'lost', mine(k) && 'on'].filter(Boolean).join(' ')}
              style={o ? { borderTopColor: hue(o[0]), ...(mine(k) ? { background: hue(o[0]) } : {}) } : undefined}
            >
              {k}
            </span>
          );
        })}
      </div>

      {grid > 0 && (
        <p className="cu-read" role="status">
          Thread {pt} of block {pb}: <code>i = blockIdx.x × blockDim.x + threadIdx.x</code> = {pb} × {bs} + {pt} ={' '}
          <b>{gi}</b>.{' '}
          {mode === 'stride' ? (
            <>
              The loop steps by <code>blockDim.x × gridDim.x</code> = {bs} × 2 = {stride}, so this thread handles{' '}
              {handled.length ? <b>{handled.join(', ')}</b> : 'nothing'}.
            </>
          ) : gi < n ? (
            <>
              It handles element <b>{gi}</b>.
            </>
          ) : (
            <>
              That is past the end of the data, so the <code>i &lt; n</code> check stops it: it does nothing.
            </>
          )}
          {uncovered > 0 && (
            <>
              {' '}
              <span className="warn">
                Elements {grid * bs} to {n - 1} have no thread at all: {n} / {bs} rounded down.
              </span>
            </>
          )}
        </p>
      )}
    </figure>
  );
}
