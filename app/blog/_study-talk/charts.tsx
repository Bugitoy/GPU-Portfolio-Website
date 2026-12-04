'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

// three small interactive charts for the Study-Talk posts. Series colours are --s1 / --s2 (validated for the dark surface).

const S1 = 'var(--s1)';
const S2 = 'var(--s2)';

// bar with a 4px rounded data-end and a square baseline
function vBar(x: number, top: number, w: number, base: number) {
  const r = Math.min(4, base - top, w / 2);
  return `M${x} ${base}V${top + r}Q${x} ${top} ${x + r} ${top}H${x + w - r}Q${x + w} ${top} ${x + w} ${top + r}V${base}Z`;
}
function hBar(base: number, y: number, len: number, h: number) {
  const r = Math.min(4, len, h / 2);
  const end = base + len;
  return `M${base} ${y}H${end - r}Q${end} ${y} ${end} ${y + r}V${y + h - r}Q${end} ${y + h} ${end - r} ${y + h}H${base}Z`;
}

type Tip = { x: number; y: number; body: ReactNode } | null;

// the plot's width in CSS pixels, so each chart draws at 1:1 and its text stays readable on a phone.
// The server and the first client render both use the fallback, so hydration matches.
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

function TipBox({ tip, vw, vh }: { tip: Tip; vw: number; vh: number }) {
  if (!tip) return null;
  // slide the box's anchor with the point (left edge at the far left, right edge at the far right) so it never leaves the plot
  const fx = Math.min(1, Math.max(0, tip.x / vw));
  return (
    <div
      className="bp-tip"
      style={{
        left: `${fx * 100}%`,
        top: `${(tip.y / vh) * 100}%`,
        transform: `translate(${(-fx * 100).toFixed(1)}%, calc(-100% - 12px))`
      }}
      role="status"
    >
      {tip.body}
    </div>
  );
}

/* ---------- commits per week ---------- */

const WEEKS = [
  { w: 'Jun 16', n: 54, note: 'Started from a UI template and moved it onto Next.js; mostly automated setup commits' },
  { w: 'Jun 23', n: 1, note: 'One commit' },
  { w: 'Jun 30', n: 0, note: 'No commits' },
  { w: 'Jul 7', n: 20, note: 'Talk (random video chat over Socket.IO) and the first quiz rooms' },
  { w: 'Jul 14', n: 38, note: 'Study groups, confessions with infinite scroll, Stream webhooks, room and global bans' },
  { w: 'Jul 21', n: 18, note: 'Responsive layouts, the streak counter, Next.js 15 fixes' },
  { w: 'Jul 28', n: 29, note: 'Input checks, plan limits, custom quizzes, the university dataset' },
  { w: 'Aug 4', n: 19, note: 'Confessions speed-ups, cross-tab vote state, pinned universities' }
];

export function CommitsChart() {
  const [plotRef, VW] = usePlotWidth();
  const VH = 250,
    ml = 34,
    mr = 8,
    mt = 22,
    mb = 30;
  const pw = VW - ml - mr,
    ph = VH - mt - mb,
    base = mt + ph;
  const max = 60;
  const band = pw / WEEKS.length;
  const bw = Math.min(24, band * 0.5);
  const y = (v: number) => base - (v / max) * ph;
  const [hover, setHover] = useState<number | null>(null);
  const labelled = new Set([0, 4]);
  const sparse = band < 48; // too narrow for every week's date: label every other one

  const tip: Tip =
    hover === null
      ? null
      : {
          x: ml + band * hover + band / 2,
          y: y(WEEKS[hover].n),
          body: (
            <>
              <b>
                Week of {WEEKS[hover].w} · {WEEKS[hover].n} commit{WEEKS[hover].n === 1 ? '' : 's'}
              </b>
              <span>{WEEKS[hover].note}</span>
            </>
          )
        };

  return (
    <figure className="bp-chart">
      <h4>Commits per week, summer 2025</h4>
      <p className="bc-sub">179 commits · week starting Monday · hover or tab through the bars</p>
      <div className="plot" ref={plotRef} style={{ position: 'relative' }}>
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          role="img"
          aria-label="Bar chart of commits per week from June 16 to August 4, 2025. Peaks of 54 in the week of June 16 and 38 in the week of July 14."
        >
          {[0, 20, 40, 60].map((v) => (
            <g key={v}>
              <line x1={ml} x2={VW - mr} y1={y(v)} y2={y(v)} className={v === 0 ? 'base' : 'grid'} />
              <text x={ml - 8} y={y(v) + 4} textAnchor="end" className="ax">
                {v}
              </text>
            </g>
          ))}
          {WEEKS.map((d, i) => {
            const x = ml + band * i + (band - bw) / 2;
            return (
              <g key={d.w}>
                {d.n > 0 && (
                  <path d={vBar(x, y(d.n), bw, base)} fill={S1} opacity={hover === null || hover === i ? 1 : 0.45} />
                )}
                {labelled.has(i) && (
                  <text x={x + bw / 2} y={y(d.n) - 6} textAnchor="middle" className="vl">
                    {d.n}
                  </text>
                )}
                {(!sparse || i % 2 === 0) && (
                  <text x={x + bw / 2} y={base + 18} textAnchor="middle" className="ax">
                    {d.w}
                  </text>
                )}
                <rect
                  x={ml + band * i}
                  y={mt}
                  width={band}
                  height={ph + mb}
                  className="hit"
                  tabIndex={0}
                  aria-label={`Week of ${d.w}: ${d.n} commits. ${d.note}`}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                />
              </g>
            );
          })}
        </svg>
        <TipBox tip={tip} vw={VW} vh={VH} />
      </div>
      <details>
        <summary>Show the data as a table</summary>
        <table>
          <thead>
            <tr>
              <th>Week of</th>
              <th className="num">Commits</th>
              <th>What shipped</th>
            </tr>
          </thead>
          <tbody>
            {WEEKS.map((d) => (
              <tr key={d.w}>
                <td>{d.w}</td>
                <td className="num">{d.n}</td>
                <td>{d.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/* ---------- lines of code by area ---------- */

const AREAS = [
  { a: 'Pages and layouts', p: 'src/app (not api)', n: 12281 },
  { a: 'Database scripts', p: 'scripts/ (minus university data)', n: 7996 },
  { a: 'API routes', p: 'src/app/api', n: 6428 },
  { a: 'Feature components', p: 'src/components', n: 6256 },
  { a: 'UI kit (shadcn/ui)', p: 'src/components/ui', n: 5256 },
  { a: 'Data + security', p: 'src/lib', n: 4751 },
  { a: 'Hooks', p: 'src/hooks', n: 3720 },
  { a: 'Prisma schema', p: 'prisma/', n: 519 },
  { a: 'Talk server', p: 'websocket/', n: 194 }
];

export function LocChart() {
  const total = AREAS.reduce((s, d) => s + d.n, 0);
  const [plotRef, VW] = usePlotWidth();
  const rowH = 30,
    mt = 8,
    labelW = 150,
    mr = 56;
  const VH = mt + AREAS.length * rowH + 26;
  const pw = VW - labelW - mr;
  const max = 14000;
  const x = (v: number) => labelW + (v / max) * pw;
  const bh = 14;
  const [hover, setHover] = useState<number | null>(null);
  const labelled = new Set([0, AREAS.length - 1]);
  const fmt = (n: number) => n.toLocaleString('en-US');
  const axisY = mt + AREAS.length * rowH;

  const tip: Tip =
    hover === null
      ? null
      : {
          x: x(AREAS[hover].n),
          y: mt + hover * rowH + (rowH - bh) / 2,
          body: (
            <>
              <b>
                {AREAS[hover].a} · {fmt(AREAS[hover].n)} lines
              </b>
              <span>
                {AREAS[hover].p} · {Math.round((AREAS[hover].n / total) * 100)}% of the total
              </span>
            </>
          )
        };

  return (
    <figure className="bp-chart">
      <h4>Where the {fmt(total)} lines live</h4>
      <p className="bc-sub">TypeScript, JavaScript and Prisma files on the final branch · hover a bar for its share</p>
      <div className="plot" ref={plotRef} style={{ position: 'relative' }}>
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          role="img"
          aria-label={`Horizontal bar chart of lines of code by area. Largest: pages and layouts with ${fmt(12281)} lines; smallest: the Talk server with 194.`}
        >
          {[0, 4000, 8000, 12000].map((v) => (
            <g key={v}>
              <line x1={x(v)} x2={x(v)} y1={mt} y2={axisY} className={v === 0 ? 'base' : 'grid'} />
              <text x={x(v)} y={axisY + 16} textAnchor="middle" className="ax">
                {v === 0 ? '0' : `${v / 1000}k`}
              </text>
            </g>
          ))}
          {AREAS.map((d, i) => {
            const yy = mt + i * rowH + (rowH - bh) / 2;
            return (
              <g key={d.a}>
                <text x={labelW - 10} y={yy + bh - 3} textAnchor="end" className="ax" style={{ fill: '#DCDCD7' }}>
                  {d.a}
                </text>
                <path
                  d={hBar(labelW, yy, Math.max(1, x(d.n) - labelW), bh)}
                  fill={S1}
                  opacity={hover === null || hover === i ? 1 : 0.45}
                />
                {labelled.has(i) && (
                  <text x={x(d.n) + 6} y={yy + bh - 3} className="vl">
                    {fmt(d.n)}
                  </text>
                )}
                <rect
                  x={0}
                  y={mt + i * rowH}
                  width={VW}
                  height={rowH}
                  className="hit"
                  tabIndex={0}
                  aria-label={`${d.a}: ${fmt(d.n)} lines`}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                />
              </g>
            );
          })}
        </svg>
        <TipBox tip={tip} vw={VW} vh={VH} />
      </div>
      <details>
        <summary>Show the data as a table</summary>
        <table>
          <thead>
            <tr>
              <th>Area</th>
              <th>Folder</th>
              <th className="num">Lines</th>
            </tr>
          </thead>
          <tbody>
            {AREAS.map((d) => (
              <tr key={d.a}>
                <td>{d.a}</td>
                <td>{d.p}</td>
                <td className="num">{fmt(d.n)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

/* ---------- hot score explorer ---------- */

function hot(b: number, d: number, c: number, v: number, hours: number, ignoreSplit = false) {
  const votes = b + d;
  const controversy = votes > 0 && !ignoreSplit ? 1 - Math.abs(b - d) / votes : 0;
  const engagement = votes + c * 2 + v * 0.1;
  return engagement * (1 + controversy) * Math.exp(-hours / 24);
}

function niceMax(v: number) {
  if (v <= 0) return 10;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

export function HotScoreExplorer() {
  const uid = useId();
  const [b, setB] = useState(12);
  const [d, setD] = useState(9);
  const [c, setC] = useState(4);
  const [v, setV] = useState(120);
  const [t, setT] = useState<number | null>(null);

  const [plotRef, VW] = usePlotWidth();
  const VH = 270,
    ml = 44,
    mr = 16,
    mt = 16,
    mb = 32;
  const pw = VW - ml - mr,
    ph = VH - mt - mb,
    base = mt + ph;
  const H = 72;

  const votes = b + d;
  const controversy = votes > 0 ? 1 - Math.abs(b - d) / votes : 0;
  const engagement = votes + c * 2 + v * 0.1;
  const now = hot(b, d, c, v, 0);
  const max = niceMax(now);
  const X = (h: number) => ml + (h / H) * pw;
  const Y = (s: number) => base - (s / max) * ph;

  // one point every half hour; cheap enough to rebuild on every render
  const line = (flat: boolean) =>
    Array.from({ length: H * 2 + 1 }, (_, i) => {
      const h = i / 2;
      return `${i ? 'L' : 'M'}${X(h).toFixed(1)} ${Y(hot(b, d, c, v, h, flat)).toFixed(1)}`;
    }).join('');
  const paths = { split: line(false), flat: line(true) };

  const same = controversy === 0;
  const y1 = Y(now),
    y2 = Y(hot(b, d, c, v, 0, true));
  const apart = Math.abs(y1 - y2) >= 16;
  // the blue label sits just above its line at 10 h, where the line has already dropped away to the right
  // (shown only if the green line clears the text's top all the way to its right end, about 56px on)
  const yFlat10 = Y(hot(b, d, c, v, 10, true));
  const labelEndH = 10 + 56 / (pw / H);
  const roomForFlat = yFlat10 - 20 - Y(hot(b, d, c, v, labelEndH)) >= 2;

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * VW;
    setT(Math.max(0, Math.min(H, Math.round(((px - ml) / pw) * H))));
  };
  const key = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    setT((p) => Math.max(0, Math.min(H, (p ?? 0) + (e.key === 'ArrowRight' ? 1 : -1))));
  };

  const tip: Tip =
    t === null
      ? null
      : {
          x: X(t),
          y: Y(hot(b, d, c, v, t)),
          body: (
            <>
              <b>{t} h after posting</b>
              <span>
                <i style={{ background: S1 }} />
                this post: {hot(b, d, c, v, t).toFixed(1)}
              </span>
              {!same && (
                <span>
                  <i style={{ background: S2 }} />
                  no split: {hot(b, d, c, v, t, true).toFixed(1)}
                </span>
              )}
            </>
          )
        };

  const slider = (label: string, val: number, set: (n: number) => void, maxV: number, step = 1) => (
    <label>
      {label}
      <output htmlFor={`${uid}-${label}`}>{val}</output>
      <input
        id={`${uid}-${label}`}
        type="range"
        min={0}
        max={maxV}
        step={step}
        value={val}
        onChange={(e) => set(Number(e.target.value))}
      />
    </label>
  );

  return (
    <figure className="bp-chart bp-hot">
      <h4>Hot score explorer</h4>
      <p className="bc-sub">Drag the sliders to build a confession, then watch its score fade over three days</p>
      <div className="controls">
        {slider('Believe votes', b, setB, 40)}
        {slider('Doubt votes', d, setD, 40)}
        {slider('Comments', c, setC, 20)}
        {slider('Views', v, setV, 500, 10)}
      </div>
      <div className="bp-legend" aria-hidden="true">
        <span>
          <i style={{ background: S1 }} />
          this post
        </span>
        {!same && (
          <span>
            <i style={{ background: S2 }} />
            same engagement, no split votes
          </span>
        )}
      </div>
      <div className="plot" ref={plotRef} style={{ position: 'relative' }}>
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          tabIndex={0}
          onPointerMove={move}
          onPointerLeave={() => setT(null)}
          onKeyDown={key}
          onBlur={() => setT(null)}
          role="img"
          aria-label={`Hot score over 72 hours. It starts at ${now.toFixed(1)} and falls to ${(now * Math.exp(-1)).toFixed(1)} after one day. Use the left and right arrow keys to read values hour by hour.`}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={ml} x2={VW - mr} y1={Y(max * f)} y2={Y(max * f)} className={f === 0 ? 'base' : 'grid'} />
              <text x={ml - 8} y={Y(max * f) + 4} textAnchor="end" className="ax">
                {+(max * f).toFixed(1)}
              </text>
            </g>
          ))}
          {[0, 12, 24, 36, 48, 60, 72].map((h) => (
            <text key={h} x={X(h)} y={base + 18} textAnchor="middle" className="ax">
              {h === 0 ? '0 h' : `${h}`}
            </text>
          ))}
          <line x1={X(24)} x2={X(24)} y1={mt} y2={base} className="grid" />
          <text x={X(24) + 6} y={mt + 12} className="ax">
            1 day: ×0.37
          </text>
          {!same && (
            <path d={paths.flat} fill="none" stroke={S2} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          )}
          <path d={paths.split} fill="none" stroke={S1} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {(same || apart) && (
            <text x={X(1.5)} y={y1 - 8} className="vl">
              {same ? 'this post (no split votes)' : 'this post'}
            </text>
          )}
          {!same && roomForFlat && (
            <text x={X(10)} y={yFlat10 - 7} className="vl">
              no split
            </text>
          )}
          {t !== null && (
            <g>
              <line x1={X(t)} x2={X(t)} y1={mt} y2={base} className="cross" />
              {!same && (
                <circle cx={X(t)} cy={Y(hot(b, d, c, v, t, true))} r={4} fill={S2} stroke="#121214" strokeWidth={2} />
              )}
              <circle cx={X(t)} cy={Y(hot(b, d, c, v, t))} r={4} fill={S1} stroke="#121214" strokeWidth={2} />
            </g>
          )}
        </svg>
        <TipBox tip={tip} vw={VW} vh={VH} />
      </div>
      <p className="readout" aria-live="polite">
        <span>
          engagement <b>{engagement.toFixed(1)}</b>
        </span>
        <span>
          controversy <b>{controversy.toFixed(2)}</b>
        </span>
        <span>
          score now <b>{now.toFixed(1)}</b>
        </span>
        <span>
          after a day <b>{(now * Math.exp(-1)).toFixed(1)}</b>
        </span>
      </p>
      <details>
        <summary>Show the data as a table</summary>
        <table>
          <thead>
            <tr>
              <th>Hours since posting</th>
              <th className="num">This post</th>
              <th className="num">No split votes</th>
            </tr>
          </thead>
          <tbody>
            {[0, 6, 12, 24, 48, 72].map((h) => (
              <tr key={h}>
                <td>{h}</td>
                <td className="num">{hot(b, d, c, v, h).toFixed(1)}</td>
                <td className="num">{hot(b, d, c, v, h, true).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
