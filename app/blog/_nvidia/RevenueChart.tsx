'use client';

import { useState } from 'react';

// NVIDIA's revenue by fiscal year (a fiscal year ends in late January, so FY2026 is mostly calendar 2025), split
// into data center and everything else. From the 10-K filings and the quarterly results; FY2027 is the first three
// quarters plus the company's outlook for the fourth. Since FY2027 NVIDIA reports two segments, Data Center and
// Edge Computing (gaming, workstations, cars, robotics and PCs), so "everything else" lines up with Edge Computing.

type Year = { fy: string; total: number; dc: number; gaming?: number; outlook?: number };

// USD millions
const YEARS: Year[] = [
  { fy: 'FY16', total: 5010, dc: 339, gaming: 2818 },
  { fy: 'FY17', total: 6910, dc: 830, gaming: 4060 },
  { fy: 'FY18', total: 9714, dc: 1932, gaming: 5513 },
  { fy: 'FY19', total: 11716, dc: 2932, gaming: 6246 },
  { fy: 'FY20', total: 10918, dc: 2983, gaming: 5518 },
  { fy: 'FY21', total: 16675, dc: 6696, gaming: 7759 },
  { fy: 'FY22', total: 26914, dc: 10613, gaming: 12462 },
  { fy: 'FY23', total: 26974, dc: 15005, gaming: 9067 },
  { fy: 'FY24', total: 60922, dc: 47525, gaming: 10447 },
  { fy: 'FY25', total: 130497, dc: 115186, gaming: 11350 },
  { fy: 'FY26', total: 215900, dc: 193700, gaming: 16000 },
  { fy: 'FY27', total: 293600, dc: 271800, outlook: 130000 }
];

const DC = '#338ced',
  REST = '#e76624';
const W = 960,
  H = 340,
  PL = 56,
  PR = 12,
  PT = 16,
  PB = 30;
const step = (W - PL - PR) / YEARS.length;
const bw = Math.round(step * 0.62);
const r1 = (v: number) => Math.round(v * 10) / 10;
const b = (m: number) => `$${(m / 1000).toFixed(1)}B`;
const pct = (x: number, of: number) => `${Math.round((x / of) * 100)}%`;

export function RevenueChart() {
  const [share, setShare] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const max = share ? 100 : 450000;
  const y = (v: number) => r1(PT + (1 - v / max) * (H - PT - PB));
  const ticks = share ? [0, 25, 50, 75, 100] : [0, 100000, 200000, 300000, 400000];
  const h = hover === null ? null : YEARS[hover];

  return (
    <figure className="bp-chart bp-wide nv-rev">
      <div className="nv-atlas-head">
        <div>
          <h4>Where NVIDIA&apos;s revenue comes from</h4>
          <p className="bc-sub">By fiscal year · FY2027 is three quarters plus NVIDIA&apos;s outlook · hover a bar</p>
        </div>
        <div className="gp-seg">
          <span>Show</span>
          <button type="button" aria-pressed={!share} onClick={() => setShare(false)}>
            Dollars
          </button>
          <button type="button" aria-pressed={share} onClick={() => setShare(true)}>
            Share
          </button>
        </div>
      </div>
      <ul className="bp-legend" aria-label="Key">
        <li>
          <i style={{ background: DC }} />
          Data center
        </li>
        <li>
          <i style={{ background: REST }} />
          Everything else: gaming, workstations, cars, PCs
        </li>
        {!share && (
          <li>
            <i className="dash" />
            Q4 FY2027 outlook
          </li>
        )}
      </ul>
      <div className="nv-atlas-plot">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Stacked bars of NVIDIA revenue by fiscal year from FY2016 to FY2027. Data center grows from 7% of revenue to 93%. The table below has the figures."
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line className={t === 0 ? 'base' : 'grid'} x1={PL} x2={W - PR} y1={y(t)} y2={y(t)} />
              <text className="ax" x={PL - 8} y={y(t) + 4} textAnchor="end">
                {share ? `${t}%` : t === 0 ? '$0' : `$${t / 1000}B`}
              </text>
            </g>
          ))}
          {YEARS.map((d, i) => {
            const x = r1(PL + i * step + (step - bw) / 2);
            const rest = d.total - d.dc;
            const dcV = share ? (d.dc / d.total) * 100 : d.dc;
            const restV = share ? (rest / d.total) * 100 : rest;
            const top = dcV + restV;
            return (
              <g key={d.fy} className={hover !== null && hover !== i ? 'dim' : undefined}>
                <rect x={x} y={y(dcV)} width={bw} height={r1(y(0) - y(dcV))} fill={DC} rx={2} />
                <rect x={x} y={y(top)} width={bw} height={Math.max(0, r1(y(dcV) - y(top) - 2))} fill={REST} rx={2} />
                {!share && d.outlook && (
                  <rect
                    className="nv-outlook"
                    x={x + 1}
                    y={y(top + d.outlook)}
                    width={bw - 2}
                    height={r1(y(top) - y(top + d.outlook) - 2)}
                    rx={2}
                  />
                )}
                {!share && i >= 8 && (
                  <text className="vl" x={x + bw / 2} y={y(top + (d.outlook ?? 0)) - 6} textAnchor="middle">
                    {d.outlook ? `~${b(d.total + d.outlook)}` : b(d.total)}
                  </text>
                )}
                <text className="ax" x={x + bw / 2} y={H - 8} textAnchor="middle">
                  {d.fy}
                </text>
                <rect
                  className="hit"
                  x={r1(PL + i * step)}
                  y={PT}
                  width={r1(step)}
                  height={H - PT - PB}
                  onPointerEnter={() => setHover(i)}
                  onClick={() => setHover(i)}
                />
              </g>
            );
          })}
        </svg>
        {h && hover !== null && (
          <div
            className="bp-tip"
            style={{
              left: `${((PL + hover * step + step / 2) / W) * 100}%`,
              top: '8%',
              transform: hover > 7 ? 'translateX(calc(-100% - 16px))' : 'translateX(16px)'
            }}
          >
            <b>
              {h.fy.replace('FY', 'FY20')}
              {h.outlook ? ', first three quarters' : ''}
            </b>
            <span>
              <i style={{ background: DC }} />
              Data center {b(h.dc)} ({pct(h.dc, h.total)})
            </span>
            <span>
              <i style={{ background: REST }} />
              Everything else {b(h.total - h.dc)}
              {h.gaming ? `, of which gaming ${b(h.gaming)}` : ''}
            </span>
            <span>Total {b(h.total)}</span>
            {h.outlook && <span>Q4 outlook: {b(h.outlook)} ±3%</span>}
          </div>
        )}
      </div>
      <details>
        <summary>Show the figures</summary>
        <table>
          <thead>
            <tr>
              <th>Fiscal year</th>
              <th className="num">Revenue</th>
              <th className="num">Data center</th>
              <th className="num">Gaming</th>
              <th className="num">Data center share</th>
            </tr>
          </thead>
          <tbody>
            {YEARS.map((d) => (
              <tr key={d.fy}>
                <td>
                  {d.fy.replace('FY', 'FY20')}
                  {d.outlook ? ' (Q1–Q3)' : ''}
                </td>
                <td className="num">{b(d.total)}</td>
                <td className="num">{b(d.dc)}</td>
                <td className="num">{d.gaming ? b(d.gaming) : 'not reported'}</td>
                <td className="num">{pct(d.dc, d.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
