'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import DATA from './data/training.json';

// The training run behind this post: train and validation loss as the model trained. The points every 500 steps are
// the lines gpt.py prints (200 batches each); the ones between are extra estimates from 40 batches each.

type Pt = { step: number; train: number; val: number };
const PTS: Pt[] = [
  ...DATA.official.map(([s, t, v]) => ({ step: s, train: t, val: v })),
  ...DATA.extra.map(([s, t, v]) => ({ step: s, train: t, val: v }))
].sort((a, b) => a.step - b.step);
const LN65 = Math.log(65);
const S1 = 'var(--s1)';
const S2 = 'var(--s2)';

function usePlotWidth(fallback = 640) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function LossChart() {
  const [ref, VW] = usePlotWidth();
  const [hover, setHover] = useState<number | null>(null);
  const VH = 300,
    ml = 38,
    mr = 70,
    mt = 14,
    mb = 34;
  const pw = VW - ml - mr,
    ph = VH - mt - mb;
  const X = (s: number) => ml + (s / 5000) * pw;
  const Y0 = 0.5, // train loss ends at 0.86, so the floor sits below it
    Y1 = 4.5;
  const Y = (v: number) => mt + ((Y1 - v) / (Y1 - Y0)) * ph;
  const path = (k: 'train' | 'val') =>
    PTS.map((p, i) => `${i ? 'L' : 'M'}${X(p.step).toFixed(1)} ${Y(p[k]).toFixed(1)}`).join('');
  const last = PTS[PTS.length - 1];
  const h = hover === null ? null : PTS[hover];

  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const s = ((e.clientX - r.left) / r.width) * 5000;
    let best = 0;
    PTS.forEach((p, i) => {
      if (Math.abs(p.step - s) < Math.abs(PTS[best].step - s)) best = i;
    });
    setHover(best);
  };

  // keep the two end labels from overlapping
  let ty = Y(last.train) + 4,
    vy = Y(last.val) + 4;
  if (Math.abs(ty - vy) < 14) {
    const mid = (ty + vy) / 2;
    const below = ty > vy ? 1 : -1; // train loss is lower, so its label normally sits below
    ty = mid + 7 * below;
    vy = mid - 7 * below;
  }

  return (
    <figure className="bp-chart gp-loss">
      <h4>Loss over 5,000 steps</h4>
      <p className="bc-sub">Cross-entropy, lower is better · my run of gpt.py on an RTX 5070 Ti laptop GPU</p>
      <div className="bp-legend">
        <span>
          <i style={{ background: S1 }} />
          train
        </span>
        <span>
          <i style={{ background: S2 }} />
          validation
        </span>
      </div>
      <div ref={ref} style={{ position: 'relative' }}>
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          width={VW}
          height={VH}
          role="img"
          aria-label={`Train and validation loss. Both start near ${DATA.official[0][2].toFixed(2)}. By step ${last.step}, train loss is ${last.train.toFixed(2)} and validation loss is ${last.val.toFixed(2)}.`}
        >
          {[0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5].map((v) => (
            <g key={v}>
              <line x1={ml} x2={ml + pw} y1={Y(v)} y2={Y(v)} className={v === Y0 ? 'base' : 'grid'} />
              <text x={ml - 8} y={Y(v) + 4} textAnchor="end" className="ax">
                {v.toFixed(1)}
              </text>
            </g>
          ))}
          {(pw < 360 ? [0, 2500, 5000] : [0, 1000, 2000, 3000, 4000, 5000]).map((s) => (
            <text key={s} x={X(s)} y={VH - 12} textAnchor="middle" className="ax">
              {s === 0 ? 'step 0' : s.toLocaleString('en-US')}
            </text>
          ))}
          <line x1={ml} x2={ml + pw} y1={Y(LN65)} y2={Y(LN65)} className="gp-ref" />
          <text x={ml + pw} y={Y(LN65) - 6} textAnchor="end" className="ax">
            ln 65 = 4.17 · a uniform guess
          </text>
          <path d={path('val')} fill="none" stroke={S2} strokeWidth={2} strokeLinejoin="round" />
          <path d={path('train')} fill="none" stroke={S1} strokeWidth={2} strokeLinejoin="round" />
          <text x={X(last.step) + 8} y={ty} className="vl">
            train {last.train.toFixed(2)}
          </text>
          <text x={X(last.step) + 8} y={vy} className="vl">
            val {last.val.toFixed(2)}
          </text>
          {h && (
            <g>
              <line x1={X(h.step)} x2={X(h.step)} y1={mt} y2={mt + ph} className="cross" />
              <circle cx={X(h.step)} cy={Y(h.val)} r={4.5} fill={S2} stroke="var(--panel)" strokeWidth={2} />
              <circle cx={X(h.step)} cy={Y(h.train)} r={4.5} fill={S1} stroke="var(--panel)" strokeWidth={2} />
            </g>
          )}
          <rect
            x={ml}
            y={mt}
            width={pw}
            height={ph}
            className="hit"
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
        {h && (
          <div
            className="bp-tip"
            style={{
              left: `${(X(h.step) / VW) * 100}%`,
              top: `${(Math.min(Y(h.train), Y(h.val)) / VH) * 100}%`,
              transform: `translate(${(-Math.min(1, Math.max(0, X(h.step) / VW)) * 100).toFixed(1)}%, calc(-100% - 12px))`
            }}
          >
            step {h.step.toLocaleString('en-US')}
            <span>
              <i style={{ background: S1 }} />
              train {h.train.toFixed(3)}
            </span>
            <span>
              <i style={{ background: S2 }} />
              val {h.val.toFixed(3)}
            </span>
          </div>
        )}
      </div>
      <details>
        <summary>What gpt.py printed</summary>
        <table>
          <thead>
            <tr>
              <th>step</th>
              <th className="num">train loss</th>
              <th className="num">val loss</th>
              <th className="num">gap</th>
            </tr>
          </thead>
          <tbody>
            {DATA.official.map(([s, t, v]) => (
              <tr key={s}>
                <td>{s}</td>
                <td className="num">{t.toFixed(4)}</td>
                <td className="num">{v.toFixed(4)}</td>
                <td className="num">{(v - t).toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

const STEPS = DATA.official.map(([s, , v]) => ({ step: s, val: v }));

export function Snapshots() {
  const [i, setI] = useState(2);
  const { step, val } = STEPS[i];
  const samples = DATA.samples as Record<string, string>;
  return (
    <figure className="bp-chart gp-snap">
      <h4>The same model, saved along the way</h4>
      <p className="bc-sub">Slide through training · each sample starts from a newline with the same random seed</p>
      <label className="rt-slider gp-snap-slider">
        <span>
          after <output>{step.toLocaleString('en-US')}</output> steps · val loss <output>{val.toFixed(2)}</output>
        </span>
        <input
          type="range"
          min={0}
          max={STEPS.length - 1}
          value={i}
          onChange={(e) => setI(Number(e.target.value))}
          aria-valuetext={`after ${step} steps, validation loss ${val.toFixed(2)}`}
        />
      </label>
      <div className="gp-snap-stack">
        {STEPS.map((s, j) => (
          <pre key={s.step} className="gp-sample" hidden={j !== i}>
            {samples[String(s.step)].replace(/^\n/, '')}
          </pre>
        ))}
      </div>
    </figure>
  );
}
