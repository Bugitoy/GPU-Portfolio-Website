'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

// The course's running example, small enough to run in the browser: a 128 × 80 plate whose top and bottom edges are
// held at 90° while the rest starts at 15°. Each step, every cell moves towards the average of its four neighbours,
// with exactly the update in the course's simulate(). Pick a cell to see the numbers one GPU thread would work with,
// and which thread that is when the kernel is launched in blocks of 256; or switch to painting heat in.

const W = 128;
const H = 80;
const N = W * H;
const BLOCK = 256; // threads per block: exactly two rows of this grid
const HOT = 90;
const COLD = 15;
const STEPS_PER_FRAME = 8;

function initial() {
  const t = new Float32Array(N).fill(COLD);
  t.fill(HOT, 0, W);
  t.fill(HOT, N - W, N);
  return t;
}

// the course's compute(id): the boundary stays as it is, every other cell takes a step of the heat equation
function step(t: Float32Array, out: Float32Array) {
  for (let id = 0; id < N; id++) {
    const c = id % W,
      r = (id / W) | 0;
    if (r > 0 && c > 0 && r < H - 1 && c < W - 1) {
      const d2x = t[id - 1] - 2 * t[id] + t[id + 1];
      const d2y = t[id - W] - 2 * t[id] + t[id + W];
      out[id] = t[id] + 0.2 * (d2x + d2y);
    } else out[id] = t[id];
  }
}

// inferno-like ramp from 15° (dark) to 90° (pale yellow)
const STOPS: [number, number, number][] = [
  [0, 0, 4],
  [40, 11, 84],
  [101, 21, 110],
  [159, 42, 99],
  [212, 72, 66],
  [245, 125, 21],
  [250, 193, 39],
  [252, 255, 164]
];
function ramp(v: number): [number, number, number] {
  const s = Math.max(0, Math.min(1, (v - COLD) / (HOT - COLD))) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(s)),
    f = s - i;
  const a = STOPS[i],
    b = STOPS[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

const f2 = (v: number) => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2)).replace('-', '−');

export function HeatSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buf = useRef<[Float32Array, Float32Array] | null>(null);
  if (!buf.current) buf.current = [initial(), new Float32Array(N)];
  const [steps, setSteps] = useState(0);
  const [, setPainted] = useState(0); // re-render the readout after painting while paused
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<'pick' | 'paint'>('pick');
  const [probe, setProbe] = useState<[number, number]>([12, 40]); // row, column
  const visible = useRef(false);
  const down = useRef(false);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(W, H);
    const t = buf.current![0];
    for (let i = 0; i < N; i++) {
      const [r, g, b] = ramp(t[i]);
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, []);

  // start when the figure scrolls into view (unless the reader prefers less motion), pause when it leaves
  useEffect(() => {
    draw();
    const el = wrapRef.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let started = false;
    const io = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      if (e.isIntersecting && !started && !still) {
        started = true;
        setPlaying(true);
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [draw]);

  const advance = useCallback(
    (n: number) => {
      for (let k = 0; k < n; k++) {
        const [a, b] = buf.current!;
        step(a, b);
        buf.current = [b, a];
      }
      setSteps((s) => s + n);
      draw();
    },
    [draw]
  );

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      if (visible.current) advance(STEPS_PER_FRAME);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, advance]);

  const cellAt = (e: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    const col = Math.max(0, Math.min(W - 1, Math.floor(((e.clientX - r.left) / r.width) * W)));
    const row = Math.max(0, Math.min(H - 1, Math.floor(((e.clientY - r.top) / r.height) * H)));
    return [row, col];
  };
  const paint = ([row, col]: [number, number]) => {
    const t = buf.current![0];
    for (let dr = -2; dr <= 2; dr++)
      for (let dc = -2; dc <= 2; dc++) {
        const rr = row + dr,
          cc = col + dc;
        if (dr * dr + dc * dc > 5 || rr <= 0 || cc <= 0 || rr >= H - 1 || cc >= W - 1) continue;
        t[rr * W + cc] = HOT;
      }
    draw();
    setPainted((k) => k + 1);
  };
  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    down.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const c = cellAt(e);
    if (mode === 'paint') paint(c);
    else setProbe(c);
  };
  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!down.current) return;
    const c = cellAt(e);
    if (mode === 'paint') paint(c);
    else setProbe(c);
  };
  const onKey = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    setProbe(([r, c]) => [Math.max(0, Math.min(H - 1, r + d[0])), Math.max(0, Math.min(W - 1, c + d[1]))]);
  };

  // the numbers for the probed cell (re-read every render, so they follow the simulation)
  const [row, col] = probe;
  const id = row * W + col;
  const t = buf.current[0];
  const edge = row === 0 || col === 0 || row === H - 1 || col === W - 1;
  const at = (r: number, c: number) => t[r * W + c];
  const d2x = edge ? 0 : at(row, col - 1) - 2 * at(row, col) + at(row, col + 1);
  const d2y = edge ? 0 : at(row - 1, col) - 2 * at(row, col) + at(row + 1, col);
  const next = edge ? at(row, col) : at(row, col) + 0.2 * (d2x + d2y);
  const blockIdx = Math.floor(id / BLOCK),
    threadIdx = id % BLOCK;

  // overlay: the probed thread's block (two rows of 256 cells), its cell and the four neighbours it reads
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const blockRow = Math.floor(id / BLOCK) * (BLOCK / W);
  const neighbours: [number, number][] = edge
    ? []
    : [
        [row - 1, col],
        [row + 1, col],
        [row, col - 1],
        [row, col + 1]
      ];

  return (
    <figure className="bp-chart cu-heat bp-wide">
      <h4>The heat simulation, one step at a time</h4>
      <p className="bc-sub">
        A 128 × 80 plate, its top and bottom edges held at 90°. Pick a cell to see one thread&apos;s work, or paint heat
        in.
      </p>
      <div className="cu-heat-bar">
        <button type="button" className="rt-btn" onClick={() => setPlaying((p) => !p)}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="rt-btn" onClick={() => advance(1)}>
          One step
        </button>
        <button
          type="button"
          className="rt-btn"
          onClick={() => {
            buf.current = [initial(), new Float32Array(N)];
            setSteps(0);
            draw();
          }}
        >
          Reset
        </button>
        <div className="gp-seg" role="group" aria-label="What a click does">
          <span>Click to</span>
          <button type="button" aria-pressed={mode === 'pick'} onClick={() => setMode('pick')}>
            pick a cell
          </button>
          <button type="button" aria-pressed={mode === 'paint'} onClick={() => setMode('paint')}>
            add heat
          </button>
        </div>
        <span className="cu-steps">step {steps.toLocaleString('en-US')}</span>
      </div>
      <div className="cu-heat-grid">
        <div ref={wrapRef} className="cu-heat-canvas">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            tabIndex={0}
            role="img"
            aria-label={`Temperature map after ${steps} steps. Heat spreads in from the hot top and bottom edges. The picked cell is row ${row}, column ${col}; arrow keys move it.`}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={() => (down.current = false)}
            onPointerCancel={() => (down.current = false)}
            onKeyDown={onKey}
            style={{ cursor: mode === 'paint' ? 'crosshair' : 'pointer' }}
          />
          <div
            className="cu-heat-block"
            style={{ top: pct(blockRow, H), height: pct(BLOCK / W, H) }}
            aria-hidden="true"
          />
          {neighbours.map(([r, c]) => (
            <div
              key={`${r}-${c}`}
              className="cu-heat-cell nb"
              style={{ left: pct(c, W), top: pct(r, H), width: pct(1, W), height: pct(1, H) }}
              aria-hidden="true"
            />
          ))}
          <div
            className="cu-heat-cell me"
            style={{ left: pct(col, W), top: pct(row, H), width: pct(1, W), height: pct(1, H) }}
            aria-hidden="true"
          />
        </div>
        <div className="cu-heat-read" role="status">
          <p className="gp-label">The cell</p>
          <dl className="cu-dl">
            <dt>row, column</dt>
            <dd>
              {row}, {col}
            </dd>
            <dt>id = row × 128 + column</dt>
            <dd>{id.toLocaleString('en-US')}</dd>
            <dt>its thread, in blocks of 256</dt>
            <dd>
              blockIdx.x = {blockIdx}, threadIdx.x = {threadIdx}
            </dd>
          </dl>
          <p className="gp-label">What that thread computes</p>
          {edge ? (
            <p className="cu-note">
              An edge cell: <code>compute</code> copies it unchanged, which is what holds the edges at their
              temperature. It is {f2(at(row, col))}°.
            </p>
          ) : (
            <dl className="cu-dl">
              <dt>T, the cell now</dt>
              <dd>{f2(at(row, col))}°</dd>
              <dt>d²T/dx² = left − 2T + right</dt>
              <dd>{f2(d2x)}</dd>
              <dt>d²T/dy² = up − 2T + down</dt>
              <dd>{f2(d2y)}</dd>
              <dt>next = T + 0.2 × (d²T/dx² + d²T/dy²)</dt>
              <dd className="acc">{f2(next)}°</dd>
            </dl>
          )}
        </div>
      </div>
      <figcaption>
        <b>Outlined</b>: the picked cell and the four neighbours its thread reads. <b>The band</b>: the 256 cells
        handled by the same thread block. The simulation runs on your CPU here, one cell after another; on the GPU,
        every one of the 10,240 cells would get its own thread.
      </figcaption>
    </figure>
  );
}
