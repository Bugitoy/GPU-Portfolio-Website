'use client';

import { useState } from 'react';
import { LADDER } from './data';
import { times } from './fmt';

// One step of the heat simulation on a 4096 × 4096 grid, from one CPU core to the whole GPU, measured. The bars are
// on a log scale, so each gridline is ten times faster than the one before. Pick a rung to see how it was launched.

const LO = Math.log10(0.1),
  HI = Math.log10(10000);
// rounded, so the server and the browser compute identical widths
const pct = (ms: number) => Math.round(((Math.log10(ms) - LO) / (HI - LO)) * 10000) / 100;
const TICKS = [0.1, 1, 10, 100, 1000, 10000];
const CPU_MS = LADDER[0].ms;

const fmtMs = (ms: number) =>
  ms >= 100 ? `${Math.round(ms).toLocaleString('en-US')} ms` : ms >= 1 ? `${ms.toFixed(1)} ms` : `${ms.toFixed(3)} ms`;
const tone = (id: string) => (id === 'cpu' ? 'cpu' : id.startsWith('t') ? 'one' : 'many');

export function KernelLadder() {
  const [sel, setSel] = useState('t1024');
  const r = LADDER.find((x) => x.id === sel)!;
  const vsCpu = CPU_MS / r.ms;

  return (
    <figure className="bp-chart cu-ladder">
      <h4>One heat step over 16.8 million cells</h4>
      <p className="bc-sub">Measured on my laptop · log scale · pick a row</p>
      <div className="cu-ladder-axis" aria-hidden="true">
        {TICKS.map((t) => (
          <span key={t} style={{ left: `${pct(t)}%` }}>
            {t >= 1000 ? `${t / 1000} s` : `${t} ms`}
          </span>
        ))}
      </div>
      <ol className="cu-ladder-rows">
        {LADDER.map((x) => (
          <li key={x.id}>
            <button
              type="button"
              aria-pressed={x.id === sel}
              onClick={() => setSel(x.id)}
              aria-label={`${x.label}: ${fmtMs(x.ms)}`}
            >
              <span className="lbl">{x.label}</span>
              <span className="track">
                {TICKS.map((t) => (
                  <i key={t} style={{ left: `${pct(t)}%` }} />
                ))}
                <span className={`bar ${tone(x.id)}`} style={{ width: `${pct(x.ms)}%` }} />
                <span className={pct(x.ms) > 78 ? 'val in' : 'val'} style={{ left: `${pct(x.ms)}%` }}>
                  {fmtMs(x.ms)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="cu-ladder-read" role="status">
        <code>{r.launch}</code>
        <p>
          {r.note}{' '}
          {r.id !== 'cpu' && (
            <b>
              {vsCpu >= 1
                ? `${times(vsCpu)} faster than the CPU core.`
                : `${times(1 / vsCpu)} slower than the CPU core.`}
            </b>
          )}
        </p>
      </div>
    </figure>
  );
}
