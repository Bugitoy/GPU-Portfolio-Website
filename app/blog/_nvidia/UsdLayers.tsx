'use client';

import { useState } from 'react';

// OpenUSD composition in miniature. A scene is a stack of layers, each holding only the values it sets ("opinions").
// For every value the strongest switched-on layer with an opinion wins; with none, the schema's fallback applies.
// Real USD adds references, variants and payloads, which resolve by the same stronger-wins rule.

type Key = 'robotX' | 'robotColor' | 'arm' | 'boxX' | 'boxColor';
type Val = number | string;

const PAINT: Record<string, string> = { grey: '#8b8b92', orange: '#e76624', cardboard: '#b08850', red: '#eb6263' };

const metres = (v: Val) => `${Number(v).toFixed(1)} m`;
const degrees = (v: Val) => `${v}°`;
const named = (v: Val) => String(v);

const ATTRS: { key: Key; label: string; path: string; fallback: Val; fmt: (v: Val) => string }[] = [
  { key: 'robotX', label: 'Robot position', path: '/Cell/Robot.translate', fallback: 0, fmt: metres },
  { key: 'robotColor', label: 'Robot colour', path: '/Cell/Robot.color', fallback: 'none', fmt: named },
  { key: 'arm', label: 'Arm angle', path: '/Cell/Robot/Arm.rotate', fallback: 0, fmt: degrees },
  { key: 'boxX', label: 'Box position', path: '/Cell/Box.translate', fallback: 0, fmt: metres },
  { key: 'boxColor', label: 'Box colour', path: '/Cell/Box.color', fallback: 'none', fmt: named }
];

type Layer = { id: string; who: string; ops: Partial<Record<Key, Val>> };

// strongest first, as USD lists sublayers
const LAYERS: Layer[] = [
  { id: 'review.usda', who: 'Safety review', ops: { robotColor: 'orange', boxColor: 'red' } },
  { id: 'sim.usda', who: 'Simulation run', ops: { arm: 65, boxX: 2.5 } },
  { id: 'layout.usda', who: 'Factory layout', ops: { robotX: 1.5, boxX: 3.8 } },
  {
    id: 'cell.usda',
    who: 'Starting scene',
    ops: { robotX: 0.2, robotColor: 'grey', arm: 0, boxX: 4.2, boxColor: 'cardboard' }
  }
];
const BY_ID = new Map(LAYERS.map((l) => [l.id, l]));
const START = LAYERS.map((l) => l.id);

// the winning opinion for one value, or null when no switched-on layer has one
function resolve(order: string[], off: string[], key: Key) {
  for (const id of order) {
    if (off.includes(id)) continue;
    const v = BY_ID.get(id)!.ops[key];
    if (v !== undefined) return { v, from: id };
  }
  return null;
}

// scene coordinates: metres along the floor to SVG x
const X = (m: number) => 40 + m * 100;
const ARM = 110;

export function UsdLayers() {
  const [order, setOrder] = useState<string[]>(START);
  const [off, setOff] = useState<string[]>([]);

  const value = (k: Key) => {
    const r = resolve(order, off, k);
    return r ? r.v : ATTRS.find((a) => a.key === k)!.fallback;
  };
  const rx = X(Number(value('robotX')));
  const bx = X(Number(value('boxX')));
  const arm = Number(value('arm'));
  const robotPaint = PAINT[String(value('robotColor'))];
  const boxPaint = PAINT[String(value('boxColor'))];

  const toggle = (id: string) => setOff((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const move = (i: number, d: number) =>
    setOrder((o) => {
      const n = [...o];
      [n[i], n[i + d]] = [n[i + d], n[i]];
      return n;
    });

  // the box's position is the value most layers disagree on, so the readout walks through it
  const say = order.filter((id) => !off.includes(id) && BY_ID.get(id)!.ops.boxX !== undefined);
  const at = (id: string) => metres(BY_ID.get(id)!.ops.boxX!);

  return (
    <figure className="bp-chart nv-usd bp-wide">
      <h4>A scene built from four layers</h4>
      <p className="bc-sub">
        Switch layers off or change their order; for each value the strongest layer wins
        <span className="nv-usd-hint">. Scroll the table sideways to reach all four layers</span>
      </p>

      <svg
        className="nv-usd-scene"
        viewBox="0 0 520 190"
        role="img"
        aria-label={`A ${robotPaint ? value('robotColor') : 'colourless'} robot at ${metres(value('robotX'))} with its arm at ${arm}°, and a ${boxPaint ? value('boxColor') : 'colourless'} box at ${metres(value('boxX'))}`}
      >
        <line className="floor" x1="8" y1="170" x2="512" y2="170" />
        <rect className="belt" x="230" y="150" width="276" height="16" rx="3" />
        {[250, 290, 330, 370, 410, 450, 490].map((x) => (
          <circle key={x} className="roller" cx={x} cy="158" r="4" />
        ))}
        <g className="move" style={{ transform: `translateX(${bx}px)` }}>
          <rect
            className={boxPaint ? 'box' : 'box bare'}
            x="-20"
            y="120"
            width="40"
            height="30"
            rx="3"
            style={boxPaint ? { fill: boxPaint } : undefined}
          />
          <text x="0" y="184" textAnchor="middle">
            box
          </text>
        </g>
        <g className="move" style={{ transform: `translateX(${rx}px)` }}>
          <g
            className={robotPaint ? 'robot' : 'robot bare'}
            style={robotPaint ? { fill: robotPaint, stroke: robotPaint } : undefined}
          >
            <rect x="-24" y="150" width="48" height="20" rx="3" />
            <rect x="-6" y="118" width="12" height="34" />
            <g className="turn" style={{ transform: `translate(0px, 120px) rotate(${arm}deg)` }}>
              <line className="boom" x1="0" y1="0" x2="0" y2={-ARM} />
              <g className="turn" style={{ transform: `translate(0px, ${-ARM}px) rotate(${-arm}deg)` }}>
                <line className="grip" x1="0" y1="0" x2="0" y2="30" />
                <path className="grip" d="M-9 42 V30 H9 V42" />
              </g>
            </g>
            <circle cx="0" cy="120" r="9" />
          </g>
          <text x="0" y="184" textAnchor="middle">
            robot
          </text>
        </g>
      </svg>

      <div className="nv-usd-grid">
        <table>
          <thead>
            <tr>
              <th scope="col">Value</th>
              <th scope="col" className="res">
                Result
              </th>
              {order.map((id, i) => {
                const on = !off.includes(id);
                return (
                  <th key={id} scope="col" className={on ? undefined : 'off'}>
                    <code>{id}</code>
                    <small>{BY_ID.get(id)!.who}</small>
                    <span className="ctl">
                      <button type="button" aria-pressed={on} onClick={() => toggle(id)}>
                        On<span className="nv-sr"> · {id}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => move(i, -1)}
                        disabled={i === 0}
                        title="Stronger"
                        aria-label={`Make ${id} stronger`}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        onClick={() => move(i, 1)}
                        disabled={i === order.length - 1}
                        title="Weaker"
                        aria-label={`Make ${id} weaker`}
                      >
                        →
                      </button>
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {ATTRS.map((a) => {
              const r = resolve(order, off, a.key);
              return (
                <tr key={a.key}>
                  <th scope="row">
                    {a.label}
                    <code>{a.path}</code>
                  </th>
                  <td className="res">
                    <b>{a.fmt(r ? r.v : a.fallback)}</b>
                    <small>{r ? `from ${r.from}` : 'fallback'}</small>
                  </td>
                  {order.map((id) => {
                    const v = BY_ID.get(id)!.ops[a.key];
                    const cls = [r?.from === id && 'win', off.includes(id) && 'off'].filter(Boolean).join(' ');
                    return (
                      <td key={id} className={cls || undefined}>
                        {v === undefined ? '' : a.fmt(v)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
          <tfoot aria-hidden="true">
            <tr>
              <td colSpan={2} />
              <td colSpan={order.length} className="nv-usd-axis">
                <span>← stronger</span>
                <span>weaker →</span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="nv-usd-bar">
        <button
          type="button"
          className="rt-btn"
          onClick={() => {
            setOrder(START);
            setOff([]);
          }}
        >
          Reset
        </button>
      </div>
      <p className="cu-read" role="status">
        {say.length === 0 ? (
          <>
            <b>Box position:</b> no switched-on layer says where the box is, so it falls back to 0 m, the default for
            any position.
          </>
        ) : say.length === 1 ? (
          <>
            <b>Box position:</b> only <code>{say[0]}</code> says where the box is, so it sits at {at(say[0])}.
          </>
        ) : (
          <>
            <b>Box position:</b>{' '}
            {say.map((id, i) => (
              <span key={id}>
                {i > 0 && (i === say.length - 1 ? ' and ' : ', ')}
                <code>{id}</code> says {at(id)}
              </span>
            ))}
            . <code>{say[0]}</code> is the strongest of them, so the box sits at {at(say[0])}. None of the files
            changes: switch <code>{say[0]}</code> off and the next one takes over.
          </>
        )}
      </p>
    </figure>
  );
}
