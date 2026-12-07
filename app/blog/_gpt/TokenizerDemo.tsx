'use client';

import { useId, useState } from 'react';
import { CHARS, glyph } from './text';

// gpt.py's tokenizer: the 65 distinct characters of tiny Shakespeare, sorted, each mapped to its position in that
// list. Type to watch encode() and decode() work, and to find the characters the model has never seen.

const STOI = new Map([...CHARS].map((c, i) => [c, i]));
const MAX = 60;

export function TokenizerDemo() {
  const inputId = useId();
  const [text, setText] = useState('To be, or not to be?');
  const chars = [...text].slice(0, MAX);
  const ids = chars.map((c) => STOI.get(c));
  const unknown = [...new Set(chars.filter((c) => !STOI.has(c)))];
  const used = new Set(chars);

  return (
    <figure className="bp-chart gp-tok">
      <h4>The tokenizer</h4>
      <p className="bc-sub">Type anything · each character becomes the number of its place in the vocabulary</p>
      <label className="gp-label" htmlFor={inputId}>
        Text
      </label>
      <textarea
        id={inputId}
        className="gp-input"
        rows={2}
        maxLength={MAX}
        spellCheck={false}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <ol className="gp-chips" aria-label="Each character and its integer">
        {chars.map((c, i) => (
          <li key={i} className={ids[i] === undefined ? 'bad' : undefined}>
            <b>{glyph(c)}</b>
            <span>{ids[i] ?? '?'}</span>
          </li>
        ))}
      </ol>

      <p className="gp-codeline">
        <span>encode(text)</span> = [{ids.map((v) => v ?? '?').join(', ')}]
      </p>
      {unknown.length > 0 ? (
        <p className="gp-warn">
          {unknown.map((c) => `'${glyph(c)}'`).join(', ')} {unknown.length === 1 ? 'is' : 'are'} not in the vocabulary,
          so <code>stoi[c]</code> raises a <code>KeyError</code>. The model can only ever read and write the 65
          characters below.
        </p>
      ) : (
        <p className="gp-codeline">
          <span>decode(encode(text))</span> = &quot;{chars.join('').replace(/\n/g, '↵')}&quot;{' '}
          <em>· the same text back</em>
        </p>
      )}

      <p className="gp-label">The whole vocabulary, chars[0] to chars[64]</p>
      <ol className="gp-vocab" aria-label="The 65 characters of the vocabulary">
        {[...CHARS].map((c, i) => (
          <li key={i} className={used.has(c) ? 'on' : undefined}>
            <b>{glyph(c)}</b>
            <span>{i}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
