'use client';

import { useState } from 'react';
import { num, pct, scoreBg, weightBg } from './color';
import DATA from './data/attention-steps.json';
import { glyph } from './text';

// The four lines of Head.forward that turn queries and keys into attention weights, run by the trained model on a
// short prompt. The scores are the real q · k values of the chosen head; the softmax row is what the model used.

type Head = { raw: number[][]; wei: number[][] };
const HEADS = DATA.heads as Head[];
const CH = [...DATA.text];
const T = CH.length;
const SCALE = 1 / Math.sqrt(64);

const STAGES = [
  {
    tab: 'q @ kᵀ',
    code: 'wei = q @ k.transpose(-2,-1)',
    say: 'Every query against every key: T × T dot products, the future included. Bigger means a better match.'
  },
  {
    tab: '× 1/√64',
    code: 'wei = wei * k.shape[-1]**-0.5',
    say: 'Divide by √64 = 8. The pattern is the same, the numbers are smaller, so the softmax that follows stays soft.'
  },
  {
    tab: 'mask',
    code: "wei = wei.masked_fill(self.tril[:T, :T] == 0, float('-inf'))",
    say: 'Everything above the diagonal is a character from the future. It becomes −∞, which the softmax turns into 0.'
  },
  {
    tab: 'softmax',
    code: 'wei = F.softmax(wei, dim=-1)',
    say: 'Each row becomes positive weights that add up to 1: how much of each earlier character this one takes.'
  }
];

function softmaxRow(r: number[], t: number, scale: number) {
  const xs = r.slice(0, t + 1).map((v) => v * scale);
  const m = Math.max(...xs);
  const e = xs.map((v) => Math.exp(v - m));
  const s = e.reduce((a, b) => a + b, 0);
  return [...e.map((v) => v / s), ...Array(T - t - 1).fill(0)];
}

const q = (c: string) => `'${glyph(c)}'`;

export function AttentionSteps() {
  const [stage, setStage] = useState(3);
  const [layer, setLayer] = useState(DATA.default[0]);
  const [head, setHead] = useState(DATA.default[1]);
  const [unscaled, setUnscaled] = useState(false);
  const [row, setRow] = useState(T - 1);

  const h = HEADS[layer * 6 + head];
  const scores = stage === 0 ? h.raw : h.raw.map((r) => r.map((v) => v * SCALE));
  const weights = unscaled ? h.raw.map((r, t) => softmaxRow(r, t, 1)) : h.wei;
  const masked = (t: number, j: number) => j > t;
  const maxAbs = Math.max(...scores.flatMap((r, t) => r.filter((_, j) => stage < 2 || !masked(t, j)).map(Math.abs)));

  const w = weights[row];
  const top = w
    .map((v, j) => [v, j] as const)
    .filter(([, j]) => j <= row)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 3);
  const best = scores[row]
    .map((v, j) => [v, j] as const)
    .filter(([, j]) => stage < 2 || j <= row)
    .sort((a, b) => b[0] - a[0])[0];

  return (
    <figure className="bp-chart gp-steps">
      <h4>Four lines of Head.forward, on real numbers</h4>
      <p className="bc-sub">
        The trained model reading &quot;{DATA.text}&quot; · pick a step, a head, and a row (one character&apos;s query)
      </p>

      <div className="gp-pick">
        <div className="gp-seg" role="group" aria-label="Layer">
          <span>layer</span>
          {[0, 1, 2, 3, 4, 5].map((l) => (
            <button key={l} type="button" aria-pressed={l === layer} onClick={() => setLayer(l)}>
              {l + 1}
            </button>
          ))}
        </div>
        <div className="gp-seg" role="group" aria-label="Head">
          <span>head</span>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <button key={k} type="button" aria-pressed={k === head} onClick={() => setHead(k)}>
              {k + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="gp-tabs" role="group" aria-label="Step">
        {STAGES.map((s, i) => (
          <button key={s.tab} type="button" aria-pressed={i === stage} onClick={() => setStage(i)}>
            <small>{i + 1}</small>
            {s.tab}
          </button>
        ))}
      </div>
      <p className="gp-codeline gp-stage-code">
        <span>{STAGES[stage].code}</span>
      </p>
      <p className="gp-say">{STAGES[stage].say}</p>

      <div className="gp-mat-scroll">
        <table
          className="gp-mat"
          aria-label={`Step ${stage + 1}: ${STAGES[stage].tab}, layer ${layer + 1}, head ${head + 1}`}
        >
          <thead>
            <tr>
              <th className="corner" scope="col">
                <span>query ↓ key →</span>
              </th>
              {CH.map((c, j) => (
                <th key={j} scope="col" className={j <= row ? undefined : 'dim'}>
                  {glyph(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CH.map((c, t) => (
              <tr key={t} className={t === row ? 'on' : undefined}>
                <th scope="row">
                  <button
                    type="button"
                    aria-pressed={t === row}
                    onClick={() => setRow(t)}
                    aria-label={`Row ${t}, ${q(c)}`}
                  >
                    {glyph(c)}
                  </button>
                </th>
                {CH.map((_, j) => {
                  if (stage >= 2 && masked(t, j))
                    return (
                      <td key={j} className="off" onClick={() => setRow(t)}>
                        {stage === 2 ? '−∞' : '0'}
                      </td>
                    );
                  if (stage === 3)
                    return (
                      <td key={j} style={weightBg(weights[t][j])} onClick={() => setRow(t)}>
                        {weights[t][j] < 0.005 ? '0' : weights[t][j].toFixed(2).replace(/^0/, '')}
                      </td>
                    );
                  return (
                    <td key={j} style={scoreBg(scores[t][j], maxAbs)} onClick={() => setRow(t)}>
                      {num(scores[t][j], stage === 0 ? 0 : 1)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="gp-steps-foot">
        <p className="rt-verdict" role="status">
          {stage === 3 ? (
            <>
              Row {row}, {q(CH[row])}: {top.map(([v, j]) => `${pct(v)} from ${q(CH[j])} at ${j}`).join(', ')}
              {row > 0 && '. The row adds up to 100%.'}
              {row === 0 && '. The first character can only look at itself.'}
            </>
          ) : (
            <>
              Row {row}, {q(CH[row])}: its query matches the key of {q(CH[best[1]])} at {best[1]} best, with a score of{' '}
              {num(best[0], 1)}.
            </>
          )}
        </p>
        {stage === 3 && (
          <label className="gp-check">
            <input type="checkbox" checked={unscaled} onChange={(e) => setUnscaled(e.target.checked)} />
            Skip the ÷ 8 (softmax the raw scores instead)
          </label>
        )}
      </div>
    </figure>
  );
}
