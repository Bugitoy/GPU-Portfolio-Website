'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ARCHS,
  ATLAS_METRICS,
  LINES,
  METRICS,
  OTHER_ARCHS,
  SEG_ORDER,
  SEGS,
  bandwidth,
  comma,
  flops,
  label,
  mem,
  transistors,
  usd,
  when,
  type Gpu,
  type Metric,
  type MetricKey
} from './gpus';
import { matches, select, setLab, toggleCompare, useGpus, useHashLink, useLab, type Data, type Lab } from './lab';

// The GPU lab in "Every NVIDIA GPU": one set of filters over an atlas of every GPU (launch year against a metric,
// on a log scale) and an explorer (a sortable list beside a detail card). Selection and the comparison list live
// in ./lab, so the comparison figure further down the post follows along.

export function GpuLab() {
  const data = useGpus();
  const lab = useLab();
  useHashLink(data, () => document.getElementById('gpu-card')?.scrollIntoView({ block: 'start' }));

  if (data === 'error')
    return <div className="nv-lab bp-wide nv-wait">The GPU list didn&apos;t load. Reload the page to try again.</div>;
  if (!data)
    return (
      <div className="nv-lab bp-wide nv-wait" aria-busy="true">
        Loading 1,070 GPUs…
      </div>
    );
  return (
    <div className="nv-lab bp-wide">
      <Filters data={data} lab={lab} />
      <Atlas data={data} lab={lab} />
      <Explorer data={data} lab={lab} />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------- filters

const filtering = (lab: Lab) => lab.segs.length > 0 || lab.arch !== '' || lab.q !== '';

function Filters({ data, lab }: { data: Data; lab: Lab }) {
  const archCount = useMemo(() => {
    const c = new Map<string, number>();
    for (const g of data.list) c.set(g.arch, (c.get(g.arch) ?? 0) + 1);
    return c;
  }, [data]);
  const archs = [...ARCHS.filter((a) => !a.plan).map((a) => a.name), ...OTHER_ARCHS].filter((a) => archCount.has(a));

  return (
    <div className="nv-filters" role="group" aria-label="Filter the GPUs">
      <div className="gp-seg nv-chips">
        <span>Show</span>
        <button type="button" aria-pressed={lab.segs.length === 0} onClick={() => setLab({ segs: [] })}>
          All
        </button>
        {SEG_ORDER.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={lab.segs.includes(s)}
            onClick={() => setLab({ segs: lab.segs.includes(s) ? lab.segs.filter((x) => x !== s) : [...lab.segs, s] })}
          >
            {SEGS[s].label}
          </button>
        ))}
      </div>
      <div className="nv-filter-row">
        <label className="nv-field">
          <span>Architecture</span>
          <select value={lab.arch} onChange={(e) => setLab({ arch: e.target.value })}>
            <option value="">All architectures</option>
            {archs.map((a) => (
              <option key={a} value={a}>
                {a} ({archCount.get(a)})
              </option>
            ))}
          </select>
        </label>
        <label className="nv-field nv-search">
          <span>Search</span>
          <input
            type="search"
            value={lab.q}
            placeholder="5090, Titan, GA102, Quadro…"
            onChange={(e) => setLab({ q: e.target.value })}
          />
        </label>
        {filtering(lab) && (
          <button type="button" className="rt-btn" onClick={() => setLab({ segs: [], arch: '', q: '' })}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------- atlas

const W = 960,
  H = 430,
  PL = 78,
  PR = 16,
  PT = 12,
  PB = 30;
const X0 = 1995,
  X1 = 2027;
const r1 = (v: number) => Math.round(v * 10) / 10;
const xAt = (year: number) => r1(PL + ((year - X0) / (X1 - X0)) * (W - PL - PR));
const DECADES = Array.from({ length: 12 }, (_, i) => 10 ** (i - 2));
const TICKS: Partial<Record<MetricKey, number[]>> = {
  mem: [1, 10, 100, 1024, 10240, 102400, 1048576] // MB, so the gridlines land on 1 GB, 10 GB, 100 GB
};
const TREND: Partial<Record<MetricKey, 'max' | 'min'>> = {
  fp32: 'max',
  gbs: 'max',
  mem: 'max',
  tr: 'max',
  eff: 'max',
  tensor: 'max',
  nm: 'min'
};

type Pt = { g: Gpu; x: number; y: number };

// a straight line through the best GPU of each year, on the log scale: its slope is the doubling (or halving) time
function fitTrend(pts: Gpu[], m: Metric, mode: 'max' | 'min') {
  const best = new Map<number, number>();
  for (const g of pts) {
    const yr = Math.floor(g.y!);
    if (yr > 2026) continue;
    const v = m.get(g)!;
    const b = best.get(yr);
    if (b === undefined || (mode === 'max' ? v > b : v < b)) best.set(yr, v);
  }
  if (best.size < 6) return null;
  const xs = [...best.keys()];
  const ys = xs.map((x) => Math.log2(best.get(x)!));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = ys.reduce((a, b) => a + b, 0) / ys.length;
  let sxy = 0,
    sxx = 0;
  xs.forEach((x, i) => {
    sxy += (x - mx) * (ys[i] - my);
    sxx += (x - mx) ** 2;
  });
  const slope = sxy / sxx;
  return { slope, mx, my, from: Math.min(...xs), to: Math.max(...xs), years: Math.abs(1 / slope) };
}

function Atlas({ data, lab }: { data: Data; lab: Lab }) {
  const [metric, setMetric] = useState<MetricKey>('fp32');
  const [hover, setHover] = useState<Pt | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const m = METRICS[metric];

  const plot = useMemo(() => {
    const gs = data.list.filter((g) => g.y !== undefined && (m.get(g) ?? 0) > 0);
    const vals = gs.map((g) => m.get(g)!);
    const ticks = TICKS[metric] ?? DECADES;
    const min = Math.min(...vals),
      max = Math.max(...vals);
    const lo = [...ticks].reverse().find((t) => t <= min) ?? ticks[0];
    const hi = ticks.find((t) => t >= max) ?? ticks[ticks.length - 1];
    const yAt = (v: number) => r1(PT + (1 - (Math.log10(v) - Math.log10(lo)) / Math.log10(hi / lo)) * (H - PT - PB));
    const pts: Pt[] = gs.map((g) => ({ g, x: xAt(g.y!), y: yAt(m.get(g)!) }));
    const mode = TREND[metric];
    const trend = mode ? fitTrend(gs, m, mode) : null;
    return { pts, yAt, ticks: ticks.filter((t) => t >= lo && t <= hi), trend, mode };
  }, [data, metric, m]);

  const on = filtering(lab);
  const fkey = `${lab.segs.join()}|${lab.arch}|${lab.q}`;
  const shown = useMemo(() => (on ? plot.pts.filter((p) => matches(p.g, lab)) : plot.pts), [plot, fkey]);

  // the dots only change with the metric or the filters, not on every hover
  const dots = useMemo(() => {
    const lit = new Set(shown);
    const draw = (p: Pt) => {
      const seg = SEGS[p.g.seg];
      const c = LINES[seg.line].color;
      return seg.mobile ? (
        <circle key={p.g.id} cx={p.x} cy={p.y} r={3.2} className="h" style={{ stroke: c }} />
      ) : (
        <circle key={p.g.id} cx={p.x} cy={p.y} r={3.6} className="f" fill={c} />
      );
    };
    return (
      <>
        {on && <g className="nv-dots off">{plot.pts.filter((p) => !lit.has(p)).map(draw)}</g>}
        <g className="nv-dots">{shown.map(draw)}</g>
      </>
    );
  }, [plot, shown, on]);

  function nearest(e: { clientX: number; clientY: number }) {
    const r = svg.current!.getBoundingClientRect();
    const vx = ((e.clientX - r.left) / r.width) * W;
    const vy = ((e.clientY - r.top) / r.height) * H;
    let best: Pt | null = null,
      bd = 15 * 15;
    for (const p of shown) {
      const d = (p.x - vx) ** 2 + (p.y - vy) ** 2;
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
    return best;
  }

  const sel = plot.pts.find((p) => p.g.id === lab.sel);
  const selGpu = data.byId.get(lab.sel);
  const t = plot.trend;
  const trendY = (yr: number) => plot.yAt(2 ** (t!.my + t!.slope * (yr - t!.mx)));

  return (
    <figure className="bp-chart nv-atlas" aria-labelledby="atlas-title">
      <div className="nv-atlas-head">
        <div>
          <h4 id="atlas-title">The atlas: every NVIDIA GPU by launch date</h4>
          <p className="bc-sub">
            {comma(shown.length)} GPUs with a figure for {m.label.toLowerCase()} · log scale · hover, then click a dot
          </p>
        </div>
        <label className="nv-field">
          <span>Plot</span>
          <select value={metric} onChange={(e) => setMetric(e.target.value as MetricKey)}>
            {ATLAS_METRICS.map((k) => (
              <option key={k} value={k}>
                {METRICS[k].label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ul className="bp-legend nv-legend" aria-label="Key">
        {Object.values(LINES).map((l) => (
          <li key={l.label}>
            <i style={{ background: l.color }} />
            {l.label}
          </li>
        ))}
        <li>
          <i className="ring" />
          Laptop or mobile
        </li>
      </ul>
      <div className="nv-atlas-plot">
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Scatter plot of ${shown.length} NVIDIA GPUs, launch year against ${m.label}. The explorer below lists the same GPUs.`}
          onPointerMove={(e) => setHover(nearest(e))}
          onPointerLeave={() => setHover(null)}
          onClick={(e) => {
            const p = nearest(e);
            if (p) select(p.g.id);
          }}
        >
          {plot.ticks.map((v) => (
            <g key={v}>
              <line className="grid" x1={PL} x2={W - PR} y1={plot.yAt(v)} y2={plot.yAt(v)} />
              <text className="ax" x={PL - 8} y={plot.yAt(v) + 4} textAnchor="end">
                {m.fmt(v)}
              </text>
            </g>
          ))}
          {[1995, 2000, 2005, 2010, 2015, 2020, 2025].map((yr) => (
            <text key={yr} className="ax" x={xAt(yr)} y={H - 8} textAnchor="middle">
              {yr}
            </text>
          ))}
          <line className="base" x1={PL} x2={W - PR} y1={H - PB} y2={H - PB} />
          {t && (
            <line className="nv-trend" x1={xAt(t.from)} x2={xAt(t.to + 1)} y1={trendY(t.from)} y2={trendY(t.to + 1)} />
          )}
          {dots}
          {sel && (
            <g className="nv-sel" pointerEvents="none">
              <circle cx={sel.x} cy={sel.y} r={7.5} />
              <text
                x={sel.x > W - 220 ? sel.x - 12 : sel.x + 12}
                y={sel.y - 10}
                textAnchor={sel.x > W - 220 ? 'end' : 'start'}
              >
                {sel.g.n}
              </text>
            </g>
          )}
          {hover && <circle className="nv-hov" cx={hover.x} cy={hover.y} r={6.5} pointerEvents="none" />}
        </svg>
        {hover && (
          <div
            className="bp-tip"
            style={{
              left: `${(hover.x / W) * 100}%`,
              top: `${(hover.y / H) * 100}%`,
              transform: `translate(${hover.x > W * 0.62 ? 'calc(-100% - 12px)' : '12px'}, ${hover.y > H * 0.6 ? 'calc(-100% - 8px)' : '8px'})`
            }}
          >
            <b>{label(hover.g)}</b>
            <span>
              {when(hover.g)} · {SEGS[hover.g.seg].label}
            </span>
            <span>
              {m.label}: {m.fmt(m.get(hover.g)!)}
            </span>
          </div>
        )}
      </div>
      <p className="cu-read nv-atlas-read" role="status">
        {t &&
          (plot.mode === 'max'
            ? `The year’s top figure doubled about every ${t.years.toFixed(1)} years from ${t.from} to ${t.to} (dashed line: a straight-line fit on the log scale). `
            : `The newest process node halved about every ${t.years.toFixed(1)} years from ${t.from} to ${t.to}. `)}
        {selGpu && !sel && `${selGpu.n} has no figure for ${m.label.toLowerCase()}, so it isn’t plotted. `}
        <span className="nv-dim">{m.about}</span>
      </p>
    </figure>
  );
}

// ---------------------------------------------------------------------------------------------- explorer

const SORTS: [Lab['sort'], string][] = [
  ['date', 'Launch date'],
  ['name', 'Name'],
  ['fp32', 'FP32 compute'],
  ['tensor', 'Tensor FP16'],
  ['gbs', 'Memory bandwidth'],
  ['mem', 'Memory'],
  ['tr', 'Transistors'],
  ['area', 'Die size'],
  ['cores', 'Shader cores'],
  ['tdp', 'Power'],
  ['price', 'Launch price'],
  ['eff', 'FP32 per watt'],
  ['value', 'FP32 per dollar']
];

function Explorer({ data, lab }: { data: Data; lab: Lab }) {
  const list = useRef<HTMLOListElement>(null);
  const fkey = `${lab.segs.join()}|${lab.arch}|${lab.q}|${lab.sort}|${lab.desc}`;
  const rows = useMemo(() => {
    const r = data.list.filter((g) => matches(g, lab));
    const dir = lab.desc ? -1 : 1;
    if (lab.sort === 'name') return r.sort((a, b) => dir * label(a).localeCompare(label(b), 'en'));
    const key = (g: Gpu) => (lab.sort === 'date' ? g.y : METRICS[lab.sort as MetricKey].get(g));
    return r.sort((a, b) => {
      const x = key(a),
        y = key(b);
      if (x === undefined) return y === undefined ? 0 : 1; // missing values go last either way
      if (y === undefined) return -1;
      return dir * (x - y);
    });
  }, [data, fkey]);

  const show: MetricKey = lab.sort === 'date' || lab.sort === 'name' ? 'fp32' : lab.sort;
  const g = data.byId.get(lab.sel) ?? rows[0];

  // keep the picked row in view inside the list, without scrolling the page
  useEffect(() => {
    const el = list.current;
    const row = el?.querySelector<HTMLElement>('.on');
    if (!el || !row) return;
    if (row.offsetTop < el.scrollTop || row.offsetTop + row.offsetHeight > el.scrollTop + el.clientHeight)
      el.scrollTop = row.offsetTop - el.clientHeight / 2;
  }, [lab.sel, fkey]);

  return (
    <div className="nv-explorer" id="explorer">
      <section className="nv-list" aria-label="GPU list">
        <div className="nv-list-head">
          <p>
            {rows.length === data.list.length
              ? `All ${comma(rows.length)} GPUs`
              : `${comma(rows.length)} of ${comma(data.list.length)} GPUs`}
          </p>
          <label className="nv-field">
            <span>Sort</span>
            <select value={lab.sort} onChange={(e) => setLab({ sort: e.target.value as Lab['sort'] })}>
              {SORTS.map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="rt-btn"
            onClick={() => setLab({ desc: !lab.desc })}
            aria-label={
              lab.desc ? 'Sorted high to low; switch to low to high' : 'Sorted low to high; switch to high to low'
            }
          >
            {lab.desc ? '↓ high first' : '↑ low first'}
          </button>
        </div>
        {rows.length === 0 ? (
          <p className="nv-none">No GPU matches. Try fewer filters.</p>
        ) : (
          <ol ref={list} className="nv-rows">
            {rows.map((r) => {
              const v = METRICS[show].get(r);
              const inCmp = lab.cmp.includes(r.id);
              return (
                <li key={r.id} className={r.id === g?.id ? 'on' : undefined}>
                  <button type="button" className="pick" aria-pressed={r.id === g?.id} onClick={() => select(r.id)}>
                    <i
                      style={{ background: LINES[SEGS[r.seg].line].color }}
                      className={SEGS[r.seg].mobile ? 'ring' : undefined}
                    />
                    <span className="nm">
                      {r.n}
                      <small>
                        {r.v ? `${r.v} · ` : ''}
                        {SEGS[r.seg].label} · {r.arch}
                      </small>
                    </span>
                    <span className="yr">{r.d ? (r.dA ? `~${r.d.slice(0, 4)}` : r.d.slice(0, 4)) : '—'}</span>
                    <span className="val">{v === undefined ? '—' : METRICS[show].fmt(v)}</span>
                  </button>
                  <button
                    type="button"
                    className="plus"
                    aria-pressed={inCmp}
                    aria-label={`${inCmp ? 'Remove' : 'Add'} ${label(r)} ${inCmp ? 'from' : 'to'} the comparison`}
                    title={inCmp ? 'In the comparison' : 'Add to the comparison'}
                    onClick={() => toggleCompare(r.id)}
                  >
                    {inCmp ? '✓' : '+'}
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </section>
      {g && <Card data={data} g={g} inCmp={lab.cmp.includes(g.id)} />}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------- detail card

const RANKED: MetricKey[] = ['fp32', 'tensor', 'gbs', 'mem', 'tr', 'eff'];

function useRanks(data: Data) {
  return useMemo(() => {
    const r = {} as Record<MetricKey, number[]>;
    for (const k of RANKED) {
      r[k] = data.list
        .map((g) => METRICS[k].get(g))
        .filter((v): v is number => v !== undefined)
        .sort((a, b) => b - a);
    }
    return r;
  }, [data]);
}

// 1 + how many values are strictly larger, by binary search on the descending list
function rankOf(desc: number[], v: number) {
  let lo = 0,
    hi = desc.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (desc[mid] > v) lo = mid + 1;
    else hi = mid;
  }
  return lo + 1;
}

function Card({ data, g, inCmp }: { data: Data; g: Gpu; inCmp: boolean }) {
  const ranks = useRanks(data);
  const [copied, setCopied] = useState(false);
  const same = g.die ? data.list.filter((x) => x.die === g.die && x.id !== g.id) : [];

  const specs: [string, ReactNode][] = [];
  const add = (k: string, v: ReactNode | false | undefined) => v !== undefined && v !== false && specs.push([k, v]);
  add('Launched', when(g));
  add('Chip', [g.die, g.code && g.code !== g.die ? g.code : ''].filter(Boolean).join(' · ') || undefined);
  add('Process', g.fab ?? (g.nm ? `${g.nm} nm` : undefined));
  add('Transistors', g.tr && `${transistors(g.tr)}${g.dies ? ` on ${g.dies} dies` : ''}`);
  add('Die size', g.area && `${comma(g.area)} mm²`);
  add('GPUs on the board', g.gpus && g.gpus > 1 && String(g.gpus));
  add('Shader cores', g.cores && `${comma(g.cores)}${g.sm ? ` in ${g.sm} SMs` : ''}`);
  add('Tensor · RT cores', (g.tc || g.rt) && `${g.tc ?? '—'} · ${g.rt ?? '—'}`);
  add('TMUs · ROPs', (g.tmu || g.rop) && `${g.tmu ?? '—'} · ${g.rop ?? '—'}`);
  add('Clock', g.clk && `${comma(g.clk)} MHz${g.boost ? `, boost ${comma(g.boost)} MHz` : ''}`);
  add('Memory', g.mem && `${mem(g.mem)}${g.mt ? ` ${g.mt}` : ''}${g.bw ? ` on a ${comma(g.bw)}-bit bus` : ''}`);
  add('Bandwidth', g.gbs && bandwidth(g.gbs));
  add('FP32', g.fp32 && flops(g.fp32));
  add('FP16', g.fp16 && flops(g.fp16));
  add('FP64', g.fp64 && flops(g.fp64));
  add('Tensor FP16 (dense)', g.tensor && flops(g.tensor));
  add('FP8 (dense)', g.fp8 && flops(g.fp8));
  add('FP4 (dense)', g.fp4 && flops(g.fp4));
  add('INT8 (dense)', g.int8 && `${comma(g.int8 / 1000)} TOPS`);
  add('AI, as marketed', g.ai && `${comma(g.ai)} ${g.aiS?.startsWith('FP4 TFLOPS') ? '' : 'TOPS '}(${g.aiS})`);
  add('NVLink', g.nvl && `${bandwidth(g.nvl)} per GPU`);
  add('Interface', g.form ?? g.bus);
  add('Power', g.tdpS ?? (g.tdp && `${comma(g.tdp)} W`));
  add('Launch price', g.price && usd(g.price));

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}#gpu=${g.id}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked: the address bar already holds the link
    }
  }

  return (
    <article className="nv-card" id="gpu-card" aria-live="polite" aria-label={`${label(g)}: details`}>
      <p className="nv-kick">
        <i style={{ background: LINES[SEGS[g.seg].line].color }} className={SEGS[g.seg].mobile ? 'ring' : undefined} />
        {SEGS[g.seg].label}
        {g.ser ? ` · ${g.ser}` : ''}
      </p>
      <h4>{g.n}</h4>
      {g.v && <p className="nv-variant">{g.v}</p>}
      <p className="nv-arch">{g.arch} architecture</p>
      {g.note && <p className="nv-cnote">{g.note}</p>}
      <dl className="nv-specs">
        {specs.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="nv-ranks">
        <p>Where it ranks among all {comma(data.list.length)}</p>
        {RANKED.map((k) => {
          const v = METRICS[k].get(g);
          if (v === undefined) return null;
          const n = ranks[k].length;
          const r = rankOf(ranks[k], v);
          const pct = n > 1 ? Math.round((1 - (r - 1) / (n - 1)) * 100) : 100;
          return (
            <div key={k} className="nv-rank">
              <span>{METRICS[k].label}</span>
              <span className="bar" aria-hidden="true">
                <b style={{ width: `${Math.max(pct, 2)}%` }} />
              </span>
              <span>
                #{comma(r)} of {comma(n)}
              </span>
            </div>
          );
        })}
      </div>
      {same.length > 0 && (
        <div className="nv-same">
          <p>
            Also built on {g.die} ({same.length}):
          </p>
          <ul>
            {same.slice(0, 12).map((x) => (
              <li key={x.id}>
                <button type="button" onClick={() => select(x.id)}>
                  {label(x)}
                </button>
              </li>
            ))}
            {same.length > 12 && <li className="nv-dim">and {same.length - 12} more</li>}
          </ul>
        </div>
      )}
      <div className="nv-card-act">
        <button type="button" className="rt-btn" aria-pressed={inCmp} onClick={() => toggleCompare(g.id)}>
          {inCmp ? '✓ In the comparison' : '+ Add to the comparison'}
        </button>
        <button type="button" className="rt-btn" onClick={copy}>
          {copied ? 'Link copied' : 'Copy a link to this GPU'}
        </button>
      </div>
      <p className="nv-src">
        {g.src === 'nv'
          ? 'Figures from NVIDIA’s datasheets and announcements.'
          : 'Figures from Wikipedia’s list of NVIDIA GPUs.'}{' '}
        Peak figures at boost clock{g.src === 'nv' ? '; tensor, FP8 and FP4 without sparsity.' : '.'}
      </p>
    </article>
  );
}
