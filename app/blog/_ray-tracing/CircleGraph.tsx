'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

// A Desmos-style graph of the ray–sphere test in 2D: a circle of radius r at the origin, a ray P(t) = O + t·d you can
// drag, and the quadratic TraceRay solves, worked out live. The formulas arrive pre-rendered from the server (KaTeX),
// so no maths library ships to the browser.

type XY = [number, number];
type State = { o: XY; d: XY; r: number };

const PRESETS: { label: string; s: State }[] = [
  { label: 'Two hits', s: { o: [-3, -3], d: [1, 1], r: 2 } },
  { label: 'Just touching', s: { o: [-3, -3 + 2 * Math.SQRT2], d: [1, 1], r: 2 } },
  { label: 'Miss', s: { o: [-3, 0], d: [1, 1], r: 2 } },
  { label: 'Circle behind', s: { o: [3, 3], d: [1, 1], r: 2 } }
];

const SPAN = 10; // the x axis runs from -5 to 5
const snap = (v: number) => Math.round(v * 10) / 10;
const f2 = (v: number) => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2)).replace('-', '−');
const pt = ([x, y]: XY) => `(${f2(x)}, ${f2(y)})`;

export type GraphTex = {
  circle: ReactNode;
  ray: ReactNode;
  point: ReactNode;
  a: ReactNode;
  b: ReactNode;
  c: ReactNode;
  disc: ReactNode;
  t0: ReactNode;
  t1: ReactNode;
};

export function CircleGraph({ tex }: { tex: GraphTex }) {
  const uid = useId();
  const [s, setS] = useState<State>(PRESETS[0].s);
  const [t, setT] = useState(3); // halfway between the two hits: the point closest to the centre
  const [active, setActive] = useState<'o' | 'd' | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [W, setW] = useState(560);
  const plotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = Math.round(Math.min(520, Math.max(280, W * 0.82)));
  const unit = W / SPAN;
  const X = (x: number) => W / 2 + x * unit;
  const Y = (y: number) => H / 2 - y * unit;
  const xMax = SPAN / 2;
  const yMax = H / 2 / unit;

  // the quadratic, exactly as TraceRay sets it up (2D here: one fewer term in each dot product)
  const { o, d, r } = s;
  const a = d[0] * d[0] + d[1] * d[1];
  const b = 2 * (o[0] * d[0] + o[1] * d[1]);
  const c = o[0] * o[0] + o[1] * o[1] - r * r;
  const rawDisc = b * b - 4 * a * c;
  const disc = Math.abs(rawDisc) < 1e-9 * Math.max(1, b * b) ? 0 : rawDisc;
  const roots =
    disc < 0 ? [] : disc === 0 ? [-b / (2 * a)] : [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)];
  const at = (tt: number): XY => [o[0] + tt * d[0], o[1] + tt * d[1]];
  const p = at(t);
  const p2 = p[0] * p[0] + p[1] * p[1];
  const onCircle = Math.abs(p2 - r * r) < 0.02;

  // the line through O along d, clipped to the plot: dashed behind O, solid ahead
  const len = Math.hypot(d[0], d[1]);
  const far = (SPAN * 2) / len;
  const back = at(-far),
    ahead = at(far);

  const toMath = (e: PointerEvent<SVGElement>): XY => {
    const svg = svgRef.current!;
    const m = svg.getScreenCTM();
    if (!m) return [0, 0];
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const clamp = (v: number, lim: number) => Math.max(-lim, Math.min(lim, v));
    return [snap(clamp((q.x - W / 2) / unit, xMax - 0.2)), snap(clamp((H / 2 - q.y) / unit, yMax - 0.2))];
  };
  const moveHandle = (which: 'o' | 'd', q: XY) =>
    setS((prev) => {
      if (which === 'o') return { ...prev, o: q };
      const nd: XY = [snap(q[0] - prev.o[0]), snap(q[1] - prev.o[1])];
      return Math.hypot(nd[0], nd[1]) < 0.2 ? prev : { ...prev, d: nd };
    });
  const down = (which: 'o' | 'd') => (e: PointerEvent<SVGGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setActive(which);
  };
  const move = (which: 'o' | 'd') => (e: PointerEvent<SVGGElement>) => {
    if (active !== which) return;
    moveHandle(which, toMath(e));
  };
  const key = (which: 'o' | 'd') => (e: KeyboardEvent<SVGGElement>) => {
    const step = e.shiftKey ? 1 : 0.1;
    const dv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (!dv) return;
    e.preventDefault();
    const base: XY = which === 'o' ? o : [o[0] + d[0], o[1] + d[1]];
    moveHandle(which, [snap(base[0] + dv[0]), snap(base[1] + dv[1])]);
  };

  const ticks = [];
  for (let i = -Math.floor(xMax); i <= Math.floor(xMax); i++) ticks.push(i);
  const yTicks = [];
  for (let i = -Math.floor(yMax); i <= Math.floor(yMax); i++) yTicks.push(i);
  const minor = [];
  for (let i = -Math.floor(xMax * 2); i <= Math.floor(xMax * 2); i++) if (i % 2) minor.push(i / 2);
  const yMinor = [];
  for (let i = -Math.floor(yMax * 2); i <= Math.floor(yMax * 2); i++) if (i % 2) yMinor.push(i / 2);
  const labelEvery = W < 420 ? 2 : 1;
  const inside = (px: number, lim: number) => px > 10 && px < lim - 10; // no tick labels cut off at the edges

  const tip: XY = [o[0] + d[0], o[1] + d[1]];
  const verdict =
    disc < 0 ? (
      <>
        <b>Δ &lt; 0: no hit.</b> The line misses the circle, so this pixel would show the background.
      </>
    ) : disc === 0 ? (
      <>
        <b>Δ = 0: one hit.</b> The line just touches the circle.
      </>
    ) : (
      <>
        <b>Δ &gt; 0: two hits,</b> where the line enters the circle (t₀, the one TraceRay keeps) and where it leaves
        (t₁).
      </>
    );
  const behind =
    roots.length > 0 && roots[0] < 0 ? (
      <p className="warn">
        {roots[roots.length - 1] < 0
          ? 'Both hits are behind O (negative t). TraceRay never checks for t > 0, so it would still count this circle and colour the pixel with it.'
          : 'O is inside the circle, so the entry point is behind it. TraceRay keeps t₀ anyway, a hit behind the camera.'}
      </p>
    ) : null;

  const vec = (v: XY) => `(${f2(v[0])}, ${f2(v[1])})`;

  return (
    <figure className="bp-chart rt-graph bp-wide">
      <h4>Ray meets circle</h4>
      <p className="bc-sub">Drag O or the tip of d, change r, or pick a case</p>
      <div className="rt-presets" role="group" aria-label="Example cases">
        {PRESETS.map((pr) => (
          <button
            type="button"
            key={pr.label}
            onClick={() => {
              setS(pr.s);
              setT(3);
            }}
          >
            {pr.label}
          </button>
        ))}
      </div>
      <div className="rt-graph-grid">
        <div className="rt-exprs">
          <div className="rt-expr">
            <i style={{ background: 'var(--s1)' }} />
            <div>
              {tex.circle}
              <label className="rt-slider">
                <span>
                  r = <output htmlFor={`${uid}-r`}>{f2(r)}</output>
                </span>
                <input
                  id={`${uid}-r`}
                  type="range"
                  min={0.5}
                  max={3.5}
                  step={0.1}
                  value={r}
                  onChange={(e) => setS({ ...s, r: Number(e.target.value) })}
                />
              </label>
            </div>
          </div>
          <div className="rt-expr">
            <i style={{ background: 'var(--s2)' }} />
            <div>
              {tex.ray}
              <p className="rt-vals">
                O = {vec(o)}, d = {vec(d)}
              </p>
            </div>
          </div>
          <div className="rt-expr">
            <i style={{ background: 'var(--s3)' }} />
            <div>
              {tex.point}
              <label className="rt-slider">
                <span>
                  t = <output htmlFor={`${uid}-t`}>{f2(t)}</output> → P = {pt(p)}, x² + y² = {f2(p2)}
                  {onCircle && <b> = r², on the circle</b>}
                </span>
                <input
                  id={`${uid}-t`}
                  type="range"
                  min={-6}
                  max={8}
                  step={0.01}
                  value={t}
                  onChange={(e) => setT(Number(e.target.value))}
                />
              </label>
            </div>
          </div>
          <dl className="rt-quad">
            <dt>{tex.a}</dt>
            <dd>{f2(a)}</dd>
            <dt>{tex.b}</dt>
            <dd>{f2(b)}</dd>
            <dt>{tex.c}</dt>
            <dd>{f2(c)}</dd>
            <dt>{tex.disc}</dt>
            <dd>{f2(disc)}</dd>
            {roots.length > 0 && (
              <>
                <dt>{tex.t0}</dt>
                <dd>
                  {f2(roots[0])} → {pt(at(roots[0]))}
                </dd>
              </>
            )}
            {roots.length > 1 && (
              <>
                <dt>{tex.t1}</dt>
                <dd>
                  {f2(roots[1])} → {pt(at(roots[1]))}
                </dd>
              </>
            )}
          </dl>
          <p className="rt-verdict">{verdict}</p>
          {behind}
        </div>

        <div className="rt-plot" ref={plotRef}>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            role="group"
            aria-label={`Graph: a circle of radius ${f2(r)} at the origin and a ray from O ${vec(o)} in direction ${vec(d)}. ${
              roots.length === 0
                ? 'The ray misses the circle.'
                : roots.length === 1
                  ? `It touches the circle at ${pt(at(roots[0]))}.`
                  : `Its line crosses the circle at ${pt(at(roots[0]))} and ${pt(at(roots[1]))}.`
            }`}
          >
            <defs>
              <clipPath id={`${uid}-clip`}>
                <rect x={0} y={0} width={W} height={H} />
              </clipPath>
              <marker
                id={`${uid}-ah`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="8"
                markerHeight="8"
                orient="auto"
              >
                <path d="M0 0L10 5L0 10z" fill="var(--s2)" />
              </marker>
            </defs>
            <g clipPath={`url(#${uid}-clip)`}>
              {minor.map((v) => (
                <line key={`mx${v}`} x1={X(v)} x2={X(v)} y1={0} y2={H} className="minor" />
              ))}
              {yMinor.map((v) => (
                <line key={`my${v}`} x1={0} x2={W} y1={Y(v)} y2={Y(v)} className="minor" />
              ))}
              {ticks.map((v) => (
                <line key={`x${v}`} x1={X(v)} x2={X(v)} y1={0} y2={H} className={v === 0 ? 'axis' : 'grid'} />
              ))}
              {yTicks.map((v) => (
                <line key={`y${v}`} x1={0} x2={W} y1={Y(v)} y2={Y(v)} className={v === 0 ? 'axis' : 'grid'} />
              ))}
              {ticks
                .filter((v) => v !== 0 && v % labelEvery === 0 && inside(X(v), W))
                .map((v) => (
                  <text key={`tx${v}`} x={X(v)} y={Y(0) + 15} textAnchor="middle" className="ax">
                    {String(v).replace('-', '−')}
                  </text>
                ))}
              {yTicks
                .filter((v) => v !== 0 && v % labelEvery === 0 && inside(Y(v), H))
                .map((v) => (
                  <text key={`ty${v}`} x={X(0) - 7} y={Y(v) + 4} textAnchor="end" className="ax">
                    {String(v).replace('-', '−')}
                  </text>
                ))}

              <circle cx={X(0)} cy={Y(0)} r={r * unit} className="rt-circle" />

              <line x1={X(back[0])} y1={Y(back[1])} x2={X(o[0])} y2={Y(o[1])} className="rt-line behind" />
              <line x1={X(o[0])} y1={Y(o[1])} x2={X(ahead[0])} y2={Y(ahead[1])} className="rt-line" />
              <line
                x1={X(o[0])}
                y1={Y(o[1])}
                x2={X(tip[0])}
                y2={Y(tip[1])}
                className="rt-dvec"
                markerEnd={`url(#${uid}-ah)`}
              />

              {roots.map((rt, i) => {
                const h = at(rt);
                // label halfway between "out from the centre" and "off to the side of the line", so it clears both.
                // The line's distance from the centre picks the side; through the centre, t₀ and t₁ take opposite sides.
                const rl = Math.hypot(h[0], h[1]) || 1;
                const side: XY = [d[1] / len, -d[0] / len];
                const dist = side[0] * h[0] + side[1] * h[1];
                const flip = Math.abs(dist) > 0.25 ? Math.sign(dist) : i === 0 ? -1 : 1;
                const ux0 = h[0] / rl + flip * side[0],
                  uy0 = h[1] / rl + flip * side[1];
                const ul = Math.hypot(ux0, uy0) || 1;
                const ux = ux0 / ul,
                  uy = uy0 / ul;
                const lx = X(h[0]) + ux * 14;
                const ly = Y(h[1]) - uy * 14;
                const anchor = ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle';
                const top = uy < -0.35 ? ly + 10 : uy > 0.35 ? ly - 18 : ly - 4; // first line's baseline
                const sub = roots.length === 1 ? '' : i === 0 ? '₀' : '₁';
                return (
                  <g key={i} className={rt < 0 ? 'rt-hit neg' : 'rt-hit'}>
                    <circle cx={X(h[0])} cy={Y(h[1])} r={5} />
                    <text x={lx} y={top} textAnchor={anchor}>
                      {`t${sub} = ${f2(rt)}`}
                    </text>
                    <text x={lx} y={top + 14} textAnchor={anchor} className="s">
                      {pt(h)}
                    </text>
                  </g>
                );
              })}

              <circle cx={X(p[0])} cy={Y(p[1])} r={5} className="rt-p" />
              <text x={X(p[0]) + 10} y={Y(p[1]) + 17} className="rt-plabel">
                P(t)
              </text>

              <g
                className={active === 'd' ? 'rt-handle tipd on' : 'rt-handle tipd'}
                tabIndex={0}
                role="button"
                aria-label={`Tip of d, at ${pt(tip)}. Drag, or use the arrow keys (Shift for steps of 1).`}
                onPointerDown={down('d')}
                onPointerMove={move('d')}
                onPointerUp={() => setActive(null)}
                onPointerCancel={() => setActive(null)}
                onKeyDown={key('d')}
              >
                <circle cx={X(tip[0])} cy={Y(tip[1])} r={18} className="hit" />
                <circle cx={X(tip[0])} cy={Y(tip[1])} r={6} className="dot" />
              </g>
              <text x={X(tip[0]) + 10} y={Y(tip[1]) + 16} className="rt-plabel b">
                d
              </text>
              <g
                className={active === 'o' ? 'rt-handle origin on' : 'rt-handle origin'}
                tabIndex={0}
                role="button"
                aria-label={`Ray origin O, at ${pt(o)}. Drag, or use the arrow keys (Shift for steps of 1).`}
                onPointerDown={down('o')}
                onPointerMove={move('o')}
                onPointerUp={() => setActive(null)}
                onPointerCancel={() => setActive(null)}
                onKeyDown={key('o')}
              >
                <circle cx={X(o[0])} cy={Y(o[1])} r={18} className="hit" />
                <circle cx={X(o[0])} cy={Y(o[1])} r={7} className="dot" />
              </g>
              <text x={X(o[0]) - 10} y={Y(o[1]) + 18} textAnchor="end" className="rt-plabel b">
                O
              </text>
            </g>
          </svg>
        </div>
      </div>
    </figure>
  );
}
