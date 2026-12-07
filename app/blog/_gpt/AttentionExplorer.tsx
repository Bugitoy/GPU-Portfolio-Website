'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { pct, weightBg } from './color';
import { glyph } from './text';

// What every head of the trained model attends to on a passage it never trained on. The weights are recorded from
// Head.forward (after the softmax, before dropout, in eval mode). To keep the file small, each row is a string with one
// base64 character per earlier position: level = round(√weight × 63), the same square-root scale the colours use, so a
// weight reads back to within about a percentage point.

type Data = { text: string; heads: string[][]; summary: { mean_dist: number; prev: number; self: number }[] };

const L = 6,
  H = 6;
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const level = (row: string, j: number) => B64.indexOf(row[j]) / 63; // √weight, 0…1
const weight = (row: string, j: number) => level(row, j) ** 2;

function Thumb({ rows }: { rows: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const n = rows.length;
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(n, n);
    for (let t = 0; t < n; t++) {
      for (let j = 0; j < n; j++) {
        const a = j <= t ? level(rows[t], j) : 0;
        const k = (t * n + j) * 4;
        img.data[k] = 23 + (180 - 23) * a;
        img.data[k + 1] = 23 + (227 - 23) * a;
        img.data[k + 2] = 26 + (90 - 26) * a;
        img.data[k + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [rows, n]);
  return <canvas ref={ref} width={n} height={n} aria-hidden="true" />;
}

export function AttentionExplorer({ src, start = [0, 0] }: { src: string; start?: [number, number] }) {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [sel, setSel] = useState(start[0] * H + start[1]);
  const [q, setQ] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    fetch(src)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: Data) => live && setData(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [src]);

  if (!data)
    return (
      <figure className="bp-chart gp-explore">
        <h4>Every head, on a passage the model never trained on</h4>
        <p className="bc-sub">
          {failed ? 'The attention data could not be loaded.' : 'Loading the attention weights…'}
        </p>
        <div className="gp-explore-skel" />
      </figure>
    );

  const chars = [...data.text];
  const n = chars.length;
  const query = q ?? n - 1;
  const row = data.heads[sel][query];
  const top = Array.from({ length: query + 1 }, (_, j) => [j, weight(row, j)] as const)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  const s = data.summary[sel];
  const layer = Math.floor(sel / H),
    head = sel % H;

  const onKey = (e: KeyboardEvent) => {
    const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    setQ(Math.max(0, Math.min(n - 1, query + d)));
  };

  const ctx = (j: number) => {
    const from = Math.max(0, j - 6);
    return `“${chars.slice(from, j).join('').replace(/\n/g, '↵')}[${glyph(chars[j])}]”`;
  };

  return (
    <figure className="bp-chart gp-explore">
      <h4>Every head, on a passage the model never trained on</h4>
      <p className="bc-sub">Pick a head · hover, tap or arrow through the characters to see where each one looks</p>

      <div className="gp-explore-grid">
        <div className="gp-heads">
          <div className="gp-heads-cols" aria-hidden="true">
            {Array.from({ length: H }, (_, k) => (
              <span key={k}>h{k + 1}</span>
            ))}
          </div>
          {Array.from({ length: L }, (_, l) => (
            <div key={l} className="gp-heads-row" role="group" aria-label={`Layer ${l + 1}`}>
              <span aria-hidden="true">L{l + 1}</span>
              {Array.from({ length: H }, (_, k) => {
                const i = l * H + k;
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={i === sel}
                    aria-label={`Layer ${l + 1}, head ${k + 1}`}
                    onClick={() => setSel(i)}
                  >
                    <Thumb rows={data.heads[i]} />
                  </button>
                );
              })}
            </div>
          ))}
          <p className="gp-heads-note">Each square is one head: row = a character, column = what it looks at.</p>
        </div>

        <div className="gp-explore-main">
          <p className="gp-explore-title">
            Layer {layer + 1}, head {head + 1}
            <span>
              looks back {s.mean_dist.toFixed(1)} characters on average · {pct(s.prev)} on the previous one
            </span>
          </p>
          <div
            className="gp-text"
            role="group"
            aria-label="The passage. Use the arrow keys to move."
            tabIndex={0}
            onKeyDown={onKey}
          >
            {chars.map((c, j) => {
              const style = j < query ? weightBg(weight(row, j)) : undefined;
              return (
                <span key={j} className="gp-tw">
                  <span
                    className={j === query ? 'gp-tc q' : j > query ? 'gp-tc fut' : 'gp-tc'}
                    style={style}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setQ(j)}
                    onClick={() => setQ(j)}
                  >
                    {c === '\n' ? '↵' : c === ' ' ? ' ' : c}
                  </span>
                  {c === '\n' && <br />}
                </span>
              );
            })}
          </div>
          <p className="gp-explore-read" role="status">
            From {ctx(query)} at position {query}, the biggest weights go to{' '}
            {top.map(([j, w], i) => (
              <span key={j}>
                {i > 0 && (i === top.length - 1 ? ' and ' : ', ')}
                <b>{ctx(j)}</b> ({pct(w)})
              </span>
            ))}
            .
          </p>
          <div className="gp-scale" aria-hidden="true">
            <span>0%</span>
            <i />
            <span>100% of the weight</span>
            <em>dim: the future, masked out</em>
          </div>
        </div>
      </div>
    </figure>
  );
}
