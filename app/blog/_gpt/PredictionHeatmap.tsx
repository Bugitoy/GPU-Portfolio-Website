'use client';

import { useState, type KeyboardEvent } from 'react';
import { pct, surpriseBg } from './color';
import DATA from './data/predictions.json';
import { glyph } from './text';

// The trained model reading a passage from the validation text, one character at a time, with up to 256 characters
// of context before each. Each character is shaded by −ln p, where p is the probability the model gave it before
// seeing it: the very number the loss averages.

type Item = { c: string; p: number; top: [string, number][] };
const ITEMS = DATA.items as Item[];
const TEXT = DATA.passage;
const START = TEXT.indexOf('daughter');

export function PredictionHeatmap() {
  const [i, setI] = useState(START);
  const it = ITEMS[i];
  // the last ~34 characters of context, starting at a word boundary
  const tail = (DATA.context_before + TEXT.slice(0, i)).slice(-34);
  const cut = tail.search(/\s/);
  const before = '…' + (cut >= 0 && cut < 12 ? tail.slice(cut + 1) : tail).replace(/\n/g, '↵');
  const inTop = it.top.some(([c]) => c === it.c);
  const nats = -Math.log(it.p);

  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    setI(Math.max(0, Math.min(ITEMS.length - 1, i + d)));
  };

  return (
    <figure className="bp-chart gp-pred">
      <h4>The model reading Shakespeare it has never seen</h4>
      <p className="bc-sub">Shaded by surprise · hover, tap or arrow through to see what it expected instead</p>

      <div className="gp-pred-grid">
        <div>
          <div
            className="gp-text gp-pred-text"
            role="group"
            aria-label="The passage. Use the arrow keys to move."
            tabIndex={0}
            onKeyDown={onKey}
          >
            {[...TEXT].map((c, j) => (
              <span key={j} className="gp-tw">
                <span
                  className={j === i ? 'gp-tc q' : 'gp-tc'}
                  style={{ background: surpriseBg(-Math.log(ITEMS[j].p)) }}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setI(j)}
                  onClick={() => setI(j)}
                >
                  {c === '\n' ? '↵' : c}
                </span>
                {c === '\n' && <br />}
              </span>
            ))}
          </div>
          <div className="gp-scale gp-scale-surprise" aria-hidden="true">
            <span>expected</span>
            <i />
            <span>surprised (p ≤ 2%)</span>
          </div>
        </div>

        <div className="gp-pred-side">
          <p className="gp-pred-ctx">
            <span>after</span> “{before}”
          </p>
          <p className="gp-label">its guesses for the next character</p>
          <ol className="gp-bars" aria-label="The model's eight most likely next characters">
            {it.top.map(([c, p]) => (
              <li key={c} className={c === it.c ? 'hit' : undefined}>
                <b>{glyph(c)}</b>
                <span className="bar">
                  <i style={{ width: `${Math.max(1, p * 100)}%` }} />
                </span>
                <span className="v">{pct(p)}</span>
              </li>
            ))}
          </ol>
          <p className="rt-verdict" role="status">
            The next character was <b>“{glyph(it.c)}”</b>
            {inTop ? '' : `, outside its top eight at ${pct(it.p)}`}. It costs −ln{' '}
            {it.p < 0.001 ? it.p.toExponential(1) : it.p.toFixed(3)} = <b>{nats.toFixed(2)}</b> in the loss
            {nats < 0.1 ? ': almost nothing, the model was sure.' : nats > 3 ? ': a real surprise.' : '.'}
          </p>
        </div>
      </div>
      <p className="gp-pred-foot">
        Averaged over all {ITEMS.length} characters, that cost is <b>{DATA.loss.toFixed(3)}</b>: the same cross-entropy
        the training loop prints as its loss.
      </p>
    </figure>
  );
}
