// Static figures for the GPT post: SVG styled by the .dg rules in app/styles/blog/post.css and the .gp rules in
// app/styles/blog/gpt.css. No client JavaScript.

import { glyph } from './text';

function Defs({ id }: { id: string }) {
  return (
    <defs>
      {(['h', 'a'] as const).map((k) => (
        <marker
          key={k}
          id={`${id}-${k}`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10z" className={k === 'a' ? 'head acc' : 'head'} />
        </marker>
      ))}
    </defs>
  );
}

function Arrow({ id, d, acc }: { id: string; d: string; acc?: boolean }) {
  return <path d={d} className={acc ? 'ln acc' : 'ln'} markerEnd={`url(#${id}-${acc ? 'a' : 'h'})`} />;
}

// a box with a code name on top and a plain description under it, centred
function Node({
  x,
  y,
  w,
  h,
  name,
  sub,
  acc
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  sub?: string;
  acc?: boolean;
}) {
  const cx = x + w / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className={acc ? 'dg-box acc' : 'dg-box'} />
      <text x={cx} y={sub ? y + h / 2 - 3 : y + h / 2 + 4} textAnchor="middle">
        {name}
      </text>
      {sub && (
        <text x={cx} y={y + h / 2 + 13} textAnchor="middle" className="s">
          {sub}
        </text>
      )}
    </g>
  );
}

function Plus({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={9} className="dg-dot" />
      <path d={`M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}`} className="ln" />
    </g>
  );
}

/* ---------- the whole model, bottom to top like the paper's figure ---------- */

export function ModelDiagram() {
  const id = 'gp-model';
  const cx = 230; // the main line
  const bx = 120,
    bw = 220; // sublayer boxes
  const skip = 64; // the residual path, on the left
  return (
    <svg className="dg gp-model" viewBox="0 0 440 700" role="img" aria-labelledby={`${id}-t ${id}-d`}>
      <title id={`${id}-t`}>The model gpt.py builds</title>
      <desc id={`${id}-d`}>
        From the bottom: the character ids look up rows of a token embedding table and a position embedding table, and
        the two are added. The result goes through six identical blocks. Each block normalizes, runs multi-head
        self-attention and adds the result back on, then normalizes again, runs a feed-forward network and adds that
        back on. A final layer norm and a linear layer turn each position into 65 scores, one per character.
      </desc>
      <Defs id={id} />

      {/* output */}
      <text x={cx} y={20} textAnchor="middle" className="h">
        LOGITS · (B, T, 65)
      </text>
      <text x={cx} y={37} textAnchor="middle" className="s">
        a score for every character, at every position
      </text>
      <Arrow id={id} d={`M${cx} 74V46`} />
      <Node x={bx} y={74} w={bw} h={38} name="lm_head" sub="Linear 384 → 65" />
      <Arrow id={id} d={`M${cx} 132V114`} />
      <Node x={bx} y={132} w={bw} h={30} name="ln_f · LayerNorm" />
      <Arrow id={id} d={`M${cx} 196V164`} />

      {/* the block */}
      <rect x={30} y={172} width={392} height={350} className="grp" />
      <text x={410} y={192} textAnchor="end" className="h">
        BLOCK × 6
      </text>
      <Plus x={cx} y={205} />
      <Arrow id={id} d={`M${cx} 236V216`} />
      <Node x={bx} y={236} w={bw} h={44} name="ffwd · FeedFoward" sub="384 → 1536 → ReLU → 384" acc />
      <Arrow id={id} d={`M${cx} 306V282`} />
      <Node x={bx} y={306} w={bw} h={28} name="ln2 · LayerNorm" />
      <path d={`M${cx} 364V336`} className="ln" />
      {/* residual around ffwd */}
      <path d={`M${cx} 352H${skip}V205H${cx - 11}`} className="ln" markerEnd={`url(#${id}-h)`} />
      <Plus x={cx} y={372} />
      <Arrow id={id} d={`M${cx} 402V383`} />
      <Node x={bx} y={402} w={bw} h={44} name="sa · MultiHeadAttention" sub="6 heads × 64 · proj 384 → 384" acc />
      <Arrow id={id} d={`M${cx} 472V448`} />
      <Node x={bx} y={472} w={bw} h={28} name="ln1 · LayerNorm" />
      <path d={`M${cx} 540V502`} className="ln" />
      {/* residual around sa */}
      <path d={`M${cx} 512H${skip}V372H${cx - 11}`} className="ln" markerEnd={`url(#${id}-h)`} />
      <text x={skip + 8} y={290} className="lbl" transform={`rotate(-90 ${skip + 8} 290)`} textAnchor="middle">
        residual
      </text>

      {/* embeddings */}
      <text x={cx + 14} y={538} className="s">
        x · (B, T, 384)
      </text>
      <Plus x={cx} y={560} />
      <path d={`M125 600V580H${cx - 7}V571`} className="ln" markerEnd={`url(#${id}-h)`} />
      <path d={`M335 600V580H${cx + 7}V571`} className="ln" markerEnd={`url(#${id}-h)`} />
      <Node x={30} y={600} w={190} h={44} name="token_embedding_table" sub="65 × 384" />
      <Node x={240} y={600} w={190} h={44} name="position_embedding_table" sub="256 × 384" />
      <Arrow id={id} d="M125 680V646" />
      <Arrow id={id} d="M335 680V646" />
      <text x={125} y={694} textAnchor="middle" className="s">
        idx · (B, T) character ids
      </text>
      <text x={335} y={694} textAnchor="middle" className="s">
        arange(T) · positions 0…T−1
      </text>
    </svg>
  );
}

/* ---------- from integers to vectors ---------- */

type Vec = number[];

// a vector drawn as a strip of cells, coloured on the diverging scale: blue below zero, orange above, grey at zero
function Strip({ x, y, v, max, cell = 9 }: { x: number; y: number; v: Vec; max: number; cell?: number }) {
  return (
    <g>
      {v.map((val, i) => {
        const a = Math.min(1, Math.abs(val) / max);
        return (
          <rect
            key={i}
            x={x + i * cell}
            y={y}
            width={cell - 1}
            height={16}
            className={val < 0 ? 'gp-neg' : 'gp-pos'}
            style={{ fillOpacity: 0.12 + 0.88 * a }}
          />
        );
      })}
      <text x={x + v.length * cell + 6} y={y + 12} className="s">
        …
      </text>
    </g>
  );
}

export function EmbeddingDiagram({ word, ids, tok, pos }: { word: string; ids: number[]; tok: Vec[]; pos: Vec[] }) {
  const id = 'gp-embed';
  const sum = tok.map((r, i) => r.map((v, j) => v + pos[i][j]));
  const max = Math.max(...[...tok, ...pos, ...sum].flat().map(Math.abs)) * 0.8;
  const n = tok[0].length;
  const cell = 8;
  const sw = n * cell; // strip width
  const top = 62,
    row = 38;
  const cTxt = 28,
    cIdx = 92,
    cTok = 150,
    cPos = cTok + sw + 52,
    cSum = cPos + sw + 52;
  const W = cSum + sw + 30;
  const H = top + word.length * row + 46;
  return (
    <svg className="dg" viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t ${id}-d`}>
      <title id={`${id}-t`}>How a row of character ids becomes a row of vectors</title>
      <desc id={`${id}-d`}>
        The word {word} encodes to the ids {ids.join(', ')}. Each id picks one row of the token embedding table, and
        each position picks one row of the position embedding table. Adding the two gives one vector of 384 numbers per
        character. Only the first {n} numbers of each vector are drawn.
      </desc>
      <Defs id={id} />
      {[
        [cTxt, 'TEXT'],
        [cIdx - 18, 'IDX'],
        [cTok, 'TOK_EMB = TOKEN TABLE[idx]'],
        [cPos, 'POS_EMB = POSITION TABLE[t]'],
        [cSum, 'X = TOK_EMB + POS_EMB']
      ].map(([x, t]) => (
        <text key={t} x={x} y={24} className="h">
          {t}
        </text>
      ))}
      <text x={cTok} y={42} className="s">
        a row of the 65 × 384 table
      </text>
      <text x={cPos} y={42} className="s">
        a row of the 256 × 384 table
      </text>
      <text x={cSum} y={42} className="s">
        one vector per character
      </text>
      {[...word].map((ch, t) => {
        const y = top + t * row;
        return (
          <g key={t}>
            <rect x={cTxt - 2} y={y - 2} width={26} height={20} className="dg-box" />
            <text x={cTxt + 11} y={y + 12} textAnchor="middle">
              {glyph(ch)}
            </text>
            <Arrow id={id} d={`M${cTxt + 28} ${y + 8}H${cIdx - 22}`} />
            <text x={cIdx} y={y + 12} textAnchor="end">
              {ids[t]}
            </text>
            <Arrow id={id} d={`M${cIdx + 6} ${y + 8}H${cTok - 6}`} />
            <Strip x={cTok} y={y} v={tok[t]} max={max} cell={cell} />
            <text x={cTok + sw + 26} y={y + 13} textAnchor="middle" className="gp-op">
              +
            </text>
            <Strip x={cPos} y={y} v={pos[t]} max={max} cell={cell} />
            <text x={cPos + sw + 26} y={y + 13} textAnchor="middle" className="gp-op">
              =
            </text>
            <Strip x={cSum} y={y} v={sum[t]} max={max} cell={cell} />
            <text x={cTok - 4} y={y + 29} className="gp-rowlbl">
              row {ids[t]}
            </text>
            <text x={cPos - 4} y={y + 29} className="gp-rowlbl">
              row {t}
            </text>
          </g>
        );
      })}
      <text x={cTxt - 2} y={H - 14} className="s">
        shape (T) = ({word.length}) of integers in, ({word.length}, 384) of numbers out. With a batch of 64 rows, (B, T)
        becomes (B, T, C).
      </text>
    </svg>
  );
}
