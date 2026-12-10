'use client';

import { useState, type FormEvent } from 'react';
import { COMPARE_ROWS, METRICS, SEGS, label, when, type Gpu } from './gpus';
import { MAX_COMPARE, setLab, toggleCompare, useGpus, useLab } from './lab';

// Side by side: up to four GPUs, one column each. Every row's bars are scaled to the largest value in that row, and
// each value after the first column carries its ratio to the first, so the first column is the baseline.

const PRESETS: [string, string[]][] = [
  ['25 years of flagships', ['geforce-256-sdr', 'geforce-8800-gtx', 'geforce-gtx-1080-ti', 'geforce-rtx-5090']],
  ['RTX 4090 vs 5090', ['geforce-rtx-4090', 'geforce-rtx-5090']],
  ['Desktop vs laptop', ['geforce-rtx-5090', 'geforce-rtx-5090-laptop']],
  ['Gaming vs workstation', ['geforce-rtx-5090', 'rtx-pro-6000-blackwell-workstation-edition']],
  ['V100 to Rubin', ['tesla-v100', 'h100-sxm', 'b200', 'rubin']],
  ['Switch vs Switch 2', ['nintendo-switch-gpu', 'nintendo-switch-2-gpu']],
  ['Jetson Nano to Thor', ['jetson-nano', 'jetson-agx-orin', 'jetson-agx-thor']],
  ['AI on a desk', ['gb10-dgx-spark', 'geforce-rtx-5090', 'rtx-pro-6000-blackwell-workstation-edition']]
];

const ratio = (r: number) =>
  r >= 100
    ? `${Math.round(r).toLocaleString('en-US')}×`
    : r >= 10
      ? `${r.toFixed(0)}×`
      : `${r.toFixed(r >= 1 ? 1 : 2)}×`;

export function GpuCompare() {
  const data = useGpus();
  const lab = useLab();
  const [text, setText] = useState('');
  const [miss, setMiss] = useState(false);

  const gs: Gpu[] =
    data && data !== 'error' ? lab.cmp.map((id) => data.byId.get(id)).filter((g) => g !== undefined) : [];
  const rows = COMPARE_ROWS.filter((k) => gs.some((g) => METRICS[k].get(g) !== undefined));

  function add(e: FormEvent) {
    e.preventDefault();
    if (!data || data === 'error') return;
    const t = text.trim().toLowerCase();
    const g = data.list.find((x) => label(x).toLowerCase() === t) ?? data.list.find((x) => x.n.toLowerCase() === t);
    if (!g) return setMiss(true);
    if (!lab.cmp.includes(g.id)) toggleCompare(g.id);
    setText('');
    setMiss(false);
  }

  return (
    <figure className="bp-chart nv-compare bp-wide" id="compare">
      <h4>Compare up to {MAX_COMPARE} GPUs</h4>
      <p className="bc-sub">
        Bars are scaled to the largest value in each row · the ratios are against the first column
      </p>
      <div className="gp-seg nv-presets">
        <span>Try</span>
        {PRESETS.map(([name, ids]) => (
          <button
            key={name}
            type="button"
            aria-pressed={ids.join() === lab.cmp.join()}
            onClick={() => setLab({ cmp: ids })}
          >
            {name}
          </button>
        ))}
      </div>
      <form className="nv-add" onSubmit={add}>
        <label className="nv-field">
          <span>Add a GPU</span>
          <input
            list="nv-names"
            value={text}
            placeholder="Type a name, e.g. GeForce GTX 970"
            aria-invalid={miss}
            onChange={(e) => {
              setText(e.target.value);
              setMiss(false);
            }}
          />
        </label>
        <button type="submit" className="rt-btn">
          Add
        </button>
        {miss && <span className="nv-miss">No GPU by that name. Pick one from the suggestions.</span>}
        {data && data !== 'error' && (
          <datalist id="nv-names">
            {data.list.map((g) => (
              <option key={g.id} value={label(g)} />
            ))}
          </datalist>
        )}
      </form>
      {!data ? (
        <p className="nv-wait">Loading…</p>
      ) : gs.length === 0 ? (
        <p className="nv-none">
          Nothing to compare yet. Pick a preset, type a name, or press + beside any GPU in the explorer.
        </p>
      ) : (
        <div className="nv-cmp-scroll">
          <table className="nv-cmp">
            <thead>
              <tr>
                <td />
                {gs.map((g) => (
                  <th key={g.id} scope="col">
                    <span className="nm">{g.n}</span>
                    {g.v && <small>{g.v}</small>}
                    <small>
                      {when(g)} · {SEGS[g.seg].label}
                    </small>
                    <small>{g.arch}</small>
                    <button type="button" aria-label={`Remove ${label(g)}`} onClick={() => toggleCompare(g.id)}>
                      ×
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((k) => {
                const m = METRICS[k];
                const vals = gs.map((g) => m.get(g));
                const present = vals.filter((v): v is number => v !== undefined);
                const max = Math.max(...present);
                const best =
                  m.more && present.length > 1 ? (m.more === 'better' ? max : Math.min(...present)) : undefined;
                const base = vals[0];
                return (
                  <tr key={k}>
                    <th scope="row" title={m.about}>
                      {m.label}
                    </th>
                    {vals.map((v, i) => (
                      <td key={gs[i].id} className={v !== undefined && v === best ? 'best' : undefined}>
                        {v === undefined ? (
                          <span className="nv-dim">—</span>
                        ) : (
                          <>
                            <span className="v">{m.fmt(v)}</span>
                            {i > 0 && base !== undefined && <small>{ratio(v / base)}</small>}
                            <span className="bar" aria-hidden="true">
                              <b style={{ width: `${Math.max((v / max) * 100, 1.5).toFixed(1)}%` }} />
                            </span>
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="cu-read nv-dim">
        Bold marks the best value where more (or, for process, less) is clearly better. Peak figures are what each chip
        can do on paper; real programs reach a fraction of them.
      </p>
    </figure>
  );
}
