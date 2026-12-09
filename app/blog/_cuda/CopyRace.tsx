'use client';

import { useState, type PointerEvent } from 'react';
import { COPY } from './data';
import { bytes, time, times } from './fmt';

// The car and the bus, measured: how long one CPU core and the GPU take to copy n bytes, from 1 byte to 1 GiB, on
// log scales. Drag across the chart (or use the slider) to pick a size.

const W = 640,
  H = 300,
  L = 64,
  R = 16,
  T = 16,
  B = 40;
const X0 = 0,
  X1 = 30; // log2 of the bytes
const Y0 = -6,
  Y1 = 2; // log10 of the milliseconds
// rounded, so the server and the browser draw identical coordinates
const r2 = (v: number) => Math.round(v * 100) / 100;
const x = (b: number) => r2(L + ((Math.log2(b) - X0) / (X1 - X0)) * (W - L - R));
const y = (ms: number) => r2(T + ((Y1 - Math.log10(ms)) / (Y1 - Y0)) * (H - T - B));
const path = (k: 'cpu' | 'gpu') => COPY.map((d, i) => `${i ? 'L' : 'M'}${x(d.bytes)},${y(d[k])}`).join('');

const X_TICKS: [number, string][] = [
  [1, '1 B'],
  [1024, '1 KiB'],
  [1 << 20, '1 MiB'],
  [1 << 30, '1 GiB']
];
const Y_TICKS: [number, string][] = [
  [1e-6, '1 ns'],
  [1e-3, '1 µs'],
  [1, '1 ms'],
  [100, '100 ms']
];
const CPU = 'var(--s2)';
const GPU = 'var(--s1)';

export function CopyRace() {
  const [i, setI] = useState(13);
  const d = COPY[i];
  const gpuWins = d.gpu < d.cpu;

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    let best = 0;
    COPY.forEach((c, k) => {
      if (Math.abs(x(c.bytes) - px) < Math.abs(x(COPY[best].bytes) - px)) best = k;
    });
    setI(best);
  };

  return (
    <figure className="bp-chart cu-copy">
      <h4>The car and the bus: copying on the CPU and on the GPU</h4>
      <p className="bc-sub">Measured on my laptop · drag across the chart to pick a size</p>
      <div className="bp-legend">
        <span>
          <i style={{ background: CPU }} />
          CPU, one core (memcpy)
        </span>
        <span>
          <i style={{ background: GPU }} />
          GPU (cudaMemcpyAsync, then wait)
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Copy time against size on log scales. The CPU is faster below about half a mebibyte, the GPU above it."
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pick(e);
        }}
        onPointerMove={(e) => e.buttons && pick(e)}
      >
        {Y_TICKS.map(([v, l]) => (
          <g key={l}>
            <line className="grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
            <text className="ax" x={L - 8} y={y(v) + 4} textAnchor="end">
              {l}
            </text>
          </g>
        ))}
        {X_TICKS.map(([v, l]) => (
          <text key={l} className="ax" x={x(v)} y={H - B + 18} textAnchor="middle">
            {l}
          </text>
        ))}
        <line className="base" x1={L} x2={W - R} y1={H - B} y2={H - B} />
        <line className="cross" x1={x(d.bytes)} x2={x(d.bytes)} y1={T} y2={H - B} />
        <path d={path('cpu')} fill="none" stroke={CPU} strokeWidth={2} />
        <path d={path('gpu')} fill="none" stroke={GPU} strokeWidth={2} />
        {COPY.map((c) => (
          <g key={c.bytes}>
            <circle cx={x(c.bytes)} cy={y(c.cpu)} r={2.5} fill={CPU} />
            <circle cx={x(c.bytes)} cy={y(c.gpu)} r={2.5} fill={GPU} />
          </g>
        ))}
        <circle cx={x(d.bytes)} cy={y(d.cpu)} r={5} fill="none" stroke={CPU} strokeWidth={2} />
        <circle cx={x(d.bytes)} cy={y(d.gpu)} r={5} fill="none" stroke={GPU} strokeWidth={2} />
        <text className="ax" x={(L + W - R) / 2} y={H - 4} textAnchor="middle">
          bytes copied (log scale)
        </text>
      </svg>
      <label className="cu-range">
        <span>Size</span>
        <input
          type="range"
          min={0}
          max={COPY.length - 1}
          value={i}
          onChange={(e) => setI(Number(e.target.value))}
          aria-valuetext={bytes(d.bytes)}
        />
        <output>{bytes(d.bytes)}</output>
      </label>
      <p className="cu-read" role="status">
        Copying <b>{bytes(d.bytes)}</b>: CPU <b style={{ color: CPU }}>{time(d.cpu)}</b>, GPU{' '}
        <b style={{ color: GPU }}>{time(d.gpu)}</b>.{' '}
        {gpuWins ? (
          <>
            The bus wins: the GPU is <b>{times(d.cpu / d.gpu)}</b> faster.
          </>
        ) : (
          <>
            The car wins: the CPU is <b>{times(d.gpu / d.cpu)}</b> faster.
          </>
        )}
      </p>
    </figure>
  );
}
