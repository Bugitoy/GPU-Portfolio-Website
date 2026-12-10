'use client';

import { useState } from 'react';

// How much of what you see is rendered the traditional way. Upscaling renders fewer pixels per frame (the scale
// applies to each axis, so its square to the area); frame generation inserts AI frames between rendered ones. Each
// frame is drawn as a 12 × 12 grid of output pixels; a lit cell is one the renderer shaded.

const SIDE = 12;

const MODES = [
  { key: 'native', label: 'Off', scale: 1, note: 'native resolution' },
  { key: 'quality', label: 'Quality', scale: 2 / 3, note: '67% of the width and height' },
  { key: 'balanced', label: 'Balanced', scale: 0.58, note: '58% of the width and height' },
  { key: 'performance', label: 'Performance', scale: 0.5, note: 'half the width and height' },
  { key: 'ultra', label: 'Ultra Performance', scale: 1 / 3, note: 'a third of the width and height' }
] as const;

const FRAMES = [
  { n: 1, label: 'Off', note: 'every frame rendered' },
  { n: 2, label: '2×', note: 'DLSS 3, RTX 40 and 50' },
  { n: 3, label: '3×', note: 'DLSS 4, RTX 50' },
  { n: 4, label: '4×', note: 'DLSS 4, RTX 50' },
  { n: 6, label: '6×', note: 'DLSS 4.5, RTX 50' }
];

// which output cells a low-resolution render lands on: n × n samples spread evenly over the frame
function litCells(scale: number) {
  const n = Math.round(SIDE * scale);
  const lit = new Set<number>();
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) lit.add(Math.floor(((i + 0.5) / n) * SIDE) * SIDE + Math.floor(((j + 0.5) / n) * SIDE));
  return lit;
}

const PX_4K = 3840 * 2160;
const FPS = 240;

export function DlssPixels() {
  const [mode, setMode] = useState<(typeof MODES)[number]['key']>('performance');
  const [frames, setFrames] = useState(4);
  const m = MODES.find((x) => x.key === mode)!;
  const f = FRAMES.find((x) => x.n === frames)!;
  const lit = litCells(m.scale);
  const area = m.scale * m.scale;
  const share = area / frames; // of the pixels on screen, the share rendered the traditional way
  const oneIn = 1 / share;
  const rendered = (PX_4K * FPS * share) / 1e6;

  return (
    <figure className="bp-chart nv-dlss bp-wide">
      <div className="nv-atlas-head">
        <div>
          <h4>How much of what you see is rendered?</h4>
          <p className="bc-sub">
            Each square is a frame on screen; lit cells are pixels the GPU rendered the usual way
          </p>
        </div>
      </div>
      <div className="nv-dlss-ctl">
        <div className="gp-seg">
          <span>Upscaling</span>
          {MODES.map((x) => (
            <button key={x.key} type="button" aria-pressed={x.key === mode} onClick={() => setMode(x.key)}>
              {x.label}
            </button>
          ))}
        </div>
        <div className="gp-seg">
          <span>Frame generation</span>
          {FRAMES.map((x) => (
            <button key={x.n} type="button" aria-pressed={x.n === frames} onClick={() => setFrames(x.n)}>
              {x.label}
            </button>
          ))}
        </div>
      </div>

      <ol className="nv-dlss-frames" aria-label={`${frames} frames on screen for each one rendered`}>
        {Array.from({ length: frames }, (_, k) => (
          <li key={k} className={k === 0 ? 'rendered' : 'made'}>
            <span className="grid" aria-hidden="true">
              {Array.from({ length: SIDE * SIDE }, (_, c) => (
                <i key={c} className={k === 0 && lit.has(c) ? 'on' : undefined} />
              ))}
            </span>
            <small>{k === 0 ? (m.scale === 1 ? 'Rendered' : 'Rendered, then upscaled') : 'Generated'}</small>
          </li>
        ))}
      </ol>

      <ul className="bp-legend nv-legend" aria-label="Key">
        <li>
          <i className="nv-dlss-key on" />
          Rendered by the GPU&apos;s shaders
        </li>
        <li>
          <i className="nv-dlss-key" />
          Produced by DLSS&apos;s AI models
        </li>
      </ul>

      <p className="cu-read" role="status">
        <b>
          {share === 1
            ? 'Every pixel'
            : `1 in ${oneIn < 10 ? oneIn.toFixed(1).replace(/\.0$/, '') : Math.round(oneIn)} pixels`}
        </b>{' '}
        on screen is rendered the traditional way ({(share * 100).toFixed(share < 0.1 ? 1 : 0)}%). Upscaling: {m.note};
        frame generation: {f.note}. On a 4K screen at {FPS} frames a second, the GPU shades about{' '}
        <b>{rendered >= 100 ? Math.round(rendered).toLocaleString('en-US') : rendered.toFixed(0)} million</b> pixels a
        second instead of {Math.round((PX_4K * FPS) / 1e6).toLocaleString('en-US')} million.
      </p>
      <p className="nv-bars-foot">
        Arithmetic, not a benchmark: generating frames has its own cost, so real frame rates rise by less than the
        multiplier, and frame generation adds a little latency, which NVIDIA offsets with Reflex.
      </p>
    </figure>
  );
}
