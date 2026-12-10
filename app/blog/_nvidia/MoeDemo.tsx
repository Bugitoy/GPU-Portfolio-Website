'use client';

import { useEffect, useState } from 'react';

// What "120B total, 12B active" means: in a mixture-of-experts layer a small router picks a few experts for each
// token, so most of the layer's weights sit idle for any one token. An illustration with 32 experts and 4 chosen
// per token; the choices are a fixed pseudo-random pattern, not a real model's routing.

const TOKENS = ['NVIDIA', ' ships', ' Vera', ' Rubin', ' racks', ' to', ' every', ' major', ' cloud', '.'];
const N = 32,
  K = 4;

// a small deterministic hash, so the server and the browser pick the same experts
function pick(t: number) {
  const chosen: number[] = [];
  let h = Math.imul(t + 1, 2654435761) >>> 0;
  while (chosen.length < K) {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    const e = h % N;
    if (!chosen.includes(e)) chosen.push(e);
  }
  return chosen.sort((a, b) => a - b);
}

export function MoeDemo() {
  const [t, setT] = useState(0);
  const [play, setPlay] = useState(false);
  const chosen = pick(t);

  useEffect(() => {
    if (!play) return;
    const id = setInterval(() => setT((x) => (x + 1) % TOKENS.length), 900);
    return () => clearInterval(id);
  }, [play]);

  // how often each expert has been used up to this token
  const used = new Array(N).fill(0);
  for (let i = 0; i <= t; i++) for (const e of pick(i)) used[e]++;

  return (
    <figure className="bp-chart nv-moe">
      <h4>One mixture-of-experts layer, token by token</h4>
      <p className="bc-sub">Illustration: 32 experts, the router picks 4 for each token</p>
      <ol className="nv-moe-tokens" aria-label="Tokens">
        {TOKENS.map((tok, i) => (
          <li key={i}>
            <button type="button" aria-pressed={i === t} onClick={() => setT(i)}>
              {tok.trim() || '·'}
            </button>
          </li>
        ))}
      </ol>
      <div className="nv-moe-grid" aria-hidden="true">
        {Array.from({ length: N }, (_, e) => (
          <span key={e} className={chosen.includes(e) ? 'on' : used[e] ? 'was' : undefined}>
            {e + 1}
          </span>
        ))}
      </div>
      <div className="nv-moe-bar">
        <button type="button" className="rt-btn" onClick={() => setT((x) => (x + TOKENS.length - 1) % TOKENS.length)}>
          ← Previous
        </button>
        <button type="button" className="rt-btn" onClick={() => setPlay((p) => !p)} aria-pressed={play}>
          {play ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="rt-btn" onClick={() => setT((x) => (x + 1) % TOKENS.length)}>
          Next →
        </button>
      </div>
      <p className="cu-read" role="status">
        Token <b>&ldquo;{TOKENS[t].trim()}&rdquo;</b> goes to experts <b>{chosen.map((e) => e + 1).join(', ')}</b>: {K}{' '}
        of {N}, so only {Math.round((K / N) * 100)}% of this layer&apos;s expert weights do any work for it. Faded cells
        have been used by earlier tokens: over a long text the work spreads across all the experts, but each token pays
        for only a few.
      </p>
    </figure>
  );
}
