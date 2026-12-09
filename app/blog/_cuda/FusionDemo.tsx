'use client';

import { useState } from 'react';

// The course's "maximum change" example, counted out access by access. a is one step of the cooling simulation and
// b the next (b = a + 0.5 × (20 − a)). The two-pass version stores every |a − b| in a temporary array and reads it
// back; the fused version computes each |a − b| as the reduction asks for it, so the temporaries never reach memory.

const A = [31, 22, 35, 48, 26, 40];
const B_ = A.map((v) => v + 0.5 * (20 - v));
const D = A.map((v, i) => Math.abs(v - B_[i]));
const n = A.length;

type Mode = 'naive' | 'fused';
type Ev = { i: number; phase: 'transform' | 'reduce' | 'fused'; reads: number; writes: number };

function events(mode: Mode): Ev[] {
  if (mode === 'fused') return A.map((_, i) => ({ i, phase: 'fused', reads: 2, writes: 0 }));
  return [
    ...A.map((_, i) => ({ i, phase: 'transform' as const, reads: 2, writes: 1 })),
    ...A.map((_, i) => ({ i, phase: 'reduce' as const, reads: 1, writes: 0 }))
  ];
}

const num = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

export function FusionDemo() {
  const [mode, setMode] = useState<Mode>('naive');
  const [k, setK] = useState(0); // how many events have happened
  const evs = events(mode);
  const done = evs.slice(0, k);
  const cur = k > 0 ? evs[k - 1] : null;
  const reads = done.reduce((s, e) => s + e.reads, 0);
  const writes = done.reduce((s, e) => s + e.writes, 0);
  const written = new Set(done.filter((e) => e.phase === 'transform').map((e) => e.i));
  const seen = done.filter((e) => e.phase !== 'transform').map((e) => e.i);
  const max = seen.length ? Math.max(...seen.map((i) => D[i])) : 0;
  const switchTo = (m: Mode) => {
    setMode(m);
    setK(0);
  };

  const cls = (row: 'a' | 'b' | 'd', i: number) => {
    if (!cur || cur.i !== i) return undefined;
    if (row === 'd') return cur.phase === 'transform' ? 'w' : cur.phase === 'reduce' ? 'r' : undefined;
    return cur.phase === 'reduce' ? undefined : 'r';
  };

  return (
    <figure className="bp-chart cu-fuse">
      <h4>Where the |a − b| values go</h4>
      <p className="bc-sub">Step through both versions and count the memory traffic</p>
      <div className="cu-heat-bar">
        <div className="gp-seg" role="group" aria-label="Version">
          <button type="button" aria-pressed={mode === 'naive'} onClick={() => switchTo('naive')}>
            transform, then reduce
          </button>
          <button type="button" aria-pressed={mode === 'fused'} onClick={() => switchTo('fused')}>
            fused with iterators
          </button>
        </div>
        <button type="button" className="rt-btn" onClick={() => setK((v) => Math.max(0, v - 1))} disabled={k === 0}>
          ← Back
        </button>
        <button
          type="button"
          className="rt-btn"
          onClick={() => setK((v) => Math.min(evs.length, v + 1))}
          disabled={k === evs.length}
        >
          Next →
        </button>
        <button type="button" className="rt-btn" onClick={() => setK(evs.length)} disabled={k === evs.length}>
          Run all
        </button>
      </div>

      <div className="cu-fuse-rows">
        <span className="k">a</span>
        {A.map((v, i) => (
          <span key={i} className={['cell', cls('a', i)].filter(Boolean).join(' ')}>
            {num(v)}
          </span>
        ))}
        <span className="k">b</span>
        {B_.map((v, i) => (
          <span key={i} className={['cell', cls('b', i)].filter(Boolean).join(' ')}>
            {num(v)}
          </span>
        ))}
        <span className="k">{mode === 'naive' ? 'diff[ ]' : 'no array'}</span>
        {D.map((v, i) =>
          mode === 'naive' ? (
            <span key={i} className={['cell', cls('d', i), !written.has(i) && 'empty'].filter(Boolean).join(' ')}>
              {written.has(i) ? num(v) : '·'}
            </span>
          ) : (
            <span key={i} className="cell ghost">
              {cur && cur.i === i ? num(v) : ''}
            </span>
          )
        )}
      </div>

      <p className="cu-read" role="status">
        {!cur && (mode === 'naive' ? 'Pass 1 writes every |a − b| into diff; pass 2 reads them back.' : 'One pass.')}
        {cur?.phase === 'transform' && (
          <>
            <b>transform</b>: read a[{cur.i}] and b[{cur.i}], write |a − b| = {num(D[cur.i])} to diff[{cur.i}].
          </>
        )}
        {cur?.phase === 'reduce' && (
          <>
            <b>reduce</b>: read diff[{cur.i}] = {num(D[cur.i])}; the largest so far is {num(max)}.
          </>
        )}
        {cur?.phase === 'fused' && (
          <>
            <b>reduce</b> asks the iterator for element {cur.i}: it reads a[{cur.i}] and b[{cur.i}] and hands back{' '}
            {num(D[cur.i])}, which never touches memory. The largest so far is {num(max)}.
          </>
        )}
      </p>
      <div className="cu-counters">
        <div>
          <b>{reads}</b>
          <span>reads</span>
        </div>
        <div>
          <b>{writes}</b>
          <span>writes</span>
        </div>
        <div>
          <b>{reads + writes}</b>
          <span>accesses, of {mode === 'naive' ? `4n = ${4 * n}` : `2n = ${2 * n}`}</span>
        </div>
        <div>
          <b>{k === evs.length ? num(max) : '…'}</b>
          <span>max |a − b|</span>
        </div>
      </div>
      <figcaption>
        The GPU does each pass in parallel, not left to right; the order here is only for counting. Either way the
        answer is the same, and the fused version moves half the bytes.
      </figcaption>
    </figure>
  );
}
