'use client';

import { useState } from 'react';

// A horizontal bar chart with a choice of measures, used for the accelerator comparison, the GitHub stars and gaming
// revenue. Bars
// are coloured by group (a vendor, or NVIDIA against everyone else), named at their left, and carry their value at
// their end; rows without a figure for the chosen measure are left out and listed under the chart.

// formats are named rather than passed as functions, so a server component can hand the chart its data
const FMT = {
  pf: (v: number) => `${v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toFixed(2)} PF`,
  gb: (v: number) => `${Math.round(v).toLocaleString('en-US')} GB`,
  tbs: (v: number) => `${v >= 10 ? v.toFixed(1) : v.toFixed(2)} TB/s`,
  stars: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 100000 ? 0 : 1)}k` : String(v)),
  int: (v: number) => v.toLocaleString('en-US'),
  usdb: (v: number) => `$${v.toFixed(1)}B`,
  pct: (v: number) => `${v.toFixed(0)}%`
};

export type BarGroup = { key: string; label: string; color: string };
export type BarMeasure = { key: string; label: string; fmt: keyof typeof FMT; note?: string };
export type BarRow = {
  name: string;
  group: string;
  values: Record<string, number | undefined>;
  tags?: Record<string, string>; // a short label after the value, e.g. the precision
  detail?: string;
};

export function HBars({
  title,
  sub,
  groups,
  measures,
  rows,
  sort = true,
  wide = true,
  tabs = false,
  foot
}: {
  title: string;
  sub: string;
  groups: BarGroup[];
  measures: BarMeasure[];
  rows: BarRow[];
  sort?: boolean;
  wide?: boolean;
  tabs?: boolean; // the measures are categories: each row belongs to one, and the rest aren't "missing"
  foot?: string;
}) {
  const [mk, setMk] = useState(measures[0].key);
  const [hover, setHover] = useState<string | null>(null);
  const m = measures.find((x) => x.key === mk)!;
  const color = new Map(groups.map((g) => [g.key, g.color]));
  const shown = rows.filter((r) => r.values[mk] !== undefined);
  if (sort) shown.sort((a, b) => b.values[mk]! - a.values[mk]!);
  const missing = rows.filter((r) => r.values[mk] === undefined);
  const max = Math.max(...shown.map((r) => r.values[mk]!));

  return (
    <figure className={wide ? 'bp-chart nv-bars bp-wide' : 'bp-chart nv-bars'}>
      <div className="nv-atlas-head">
        <div>
          <h4>{title}</h4>
          <p className="bc-sub">{sub}</p>
        </div>
        {measures.length > 1 && (
          <div className="gp-seg">
            <span>Show</span>
            {measures.map((x) => (
              <button key={x.key} type="button" aria-pressed={x.key === mk} onClick={() => setMk(x.key)}>
                {x.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {groups.length > 1 && (
        <ul className="bp-legend nv-legend" aria-label="Key">
          {groups.map((g) => (
            <li key={g.key}>
              <i style={{ background: g.color }} />
              {g.label}
            </li>
          ))}
        </ul>
      )}
      <ol className="nv-bar-rows" aria-label={`${title}: ${m.label}`}>
        {shown.map((r) => {
          const v = r.values[mk]!;
          const w = Math.max((v / max) * 100, 0.6);
          return (
            <li
              key={r.name}
              className={hover && hover !== r.name ? 'dim' : undefined}
              onPointerEnter={() => setHover(r.name)}
              onPointerLeave={() => setHover(null)}
            >
              <span className="lbl">{r.name}</span>
              <span className="track">
                <span className="bar" style={{ width: `${w.toFixed(2)}%`, background: color.get(r.group) }} />
                <span className={w > 72 ? 'val in' : 'val'} style={{ left: `${w.toFixed(2)}%` }}>
                  {FMT[m.fmt](v)}
                  {r.tags?.[mk] && <em> {r.tags[mk]}</em>}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="cu-read nv-bars-read" role="status">
        {hover ? (
          <>
            <b>{hover}</b> {rows.find((r) => r.name === hover)?.detail}
          </>
        ) : (
          m.note
        )}
        {!tabs && missing.length > 0 && (
          <span className="nv-dim"> No figure published for: {missing.map((r) => r.name).join(', ')}.</span>
        )}
      </p>
      {foot && <p className="nv-bars-foot">{foot}</p>}
    </figure>
  );
}
