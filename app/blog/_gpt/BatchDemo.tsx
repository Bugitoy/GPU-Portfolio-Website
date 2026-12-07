'use client';

import { useState } from 'react';
import { CHARS, OPENING, glyph } from './text';

// get_batch() at a size that fits on screen: batch_size 4 instead of 64, block_size 8 instead of 256. Each row is a
// random window of the text; y is the same window shifted one character to the right. Pick a cell to see the
// prediction it trains: everything up to that cell in x, and the character under it in y.

const B = 4;
const T = 8;
const START = [0, 113, 446, 925]; // the first batch is fixed, so the server and the browser render the same thing
const STOI = new Map([...CHARS].map((c, i) => [c, i]));

const quote = (s: string) => `"${s.replace(/\n/g, '↵')}"`;

export function BatchDemo() {
  const [ix, setIx] = useState(START);
  const [sel, setSel] = useState<[number, number]>([1, 5]);
  const [ints, setInts] = useState(false);
  const [b, t] = sel;

  const draw = () => {
    setIx(Array.from({ length: B }, () => Math.floor(Math.random() * (OPENING.length - T))));
  };
  const cell = (c: string) => (ints ? String(STOI.get(c)) : glyph(c));
  const x = (r: number) => OPENING.slice(ix[r], ix[r] + T);
  const y = (r: number) => OPENING.slice(ix[r] + 1, ix[r] + T + 1);
  const context = x(b).slice(0, t + 1);
  const target = y(b)[t];

  return (
    <figure className="bp-chart gp-batch">
      <h4>One batch, shrunk to 4 × 8</h4>
      <p className="bc-sub">Pick any cell in x · it trains one prediction: the cells up to it predict the one below</p>

      <div className="gp-batch-bar">
        <button type="button" className="rt-btn" onClick={draw}>
          Draw a new batch
        </button>
        <div className="gp-seg" role="group" aria-label="Show the batch as">
          <button type="button" aria-pressed={!ints} onClick={() => setInts(false)}>
            Characters
          </button>
          <button type="button" aria-pressed={ints} onClick={() => setInts(true)}>
            Integers
          </button>
        </div>
      </div>

      <div className="gp-batch-scroll">
        <table className="gp-batch-grid">
          <thead>
            <tr>
              <th scope="col">ix</th>
              <th scope="col" colSpan={T}>
                x = data[i : i+8]
              </th>
              <th scope="col" colSpan={T}>
                y = data[i+1 : i+9]
              </th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: B }, (_, r) => (
              <tr key={r}>
                <th scope="row">{ix[r]}</th>
                {[...x(r)].map((c, j) => {
                  const on = r === b && j <= t;
                  return (
                    <td
                      key={`x${j}`}
                      className={['x', j === 0 && 'first', on && 'ctx', on && j === t && 'end']
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <button
                        type="button"
                        aria-label={`Row ${r + 1}, position ${j}: ${quote(c)}`}
                        aria-pressed={r === b && j === t}
                        onClick={() => setSel([r, j])}
                      >
                        {cell(c)}
                      </button>
                    </td>
                  );
                })}
                {[...y(r)].map((c, j) => (
                  <td
                    key={`y${j}`}
                    className={['y', j === 0 && 'first', r === b && j === t && 'tgt'].filter(Boolean).join(' ')}
                  >
                    <span>{cell(c)}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="gp-codeline gp-batch-read" role="status">
        <span>
          x[{b}, :{t + 1}]
        </span>{' '}
        = {quote(context)} <span className="gp-arrow">→</span>{' '}
        <span>
          y[{b}, {t}]
        </span>{' '}
        = {quote(target)}
      </p>

      <p className="gp-label">All 8 predictions in row {b + 1}</p>
      <ol className="gp-pairs">
        {[...x(b)].map((_, j) => (
          <li key={j} className={j === t ? 'on' : undefined}>
            <span className="c">{quote(x(b).slice(0, j + 1))}</span>
            <span className="gp-arrow">→</span>
            <span className="tg">{quote(y(b)[j])}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
