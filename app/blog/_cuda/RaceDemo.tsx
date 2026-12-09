'use client';

import { useState } from 'react';
import { COUNTER } from './data';

// Two threads add 1 to the same counter. With a plain read, add and write, you choose the order their steps run in
// and can lose an update; with an atomic, each thread's whole increment is one step that nothing can come between.

type Kind = 'plain' | 'atomic';
type Thread = { pc: number; reg: number | null };
type Log = { who: 'A' | 'B'; text: string };
type State = { mem: number; th: Record<'A' | 'B', Thread>; log: Log[] };

const PLAIN = ['old = count', 'new = old + 1', 'count = new'];
const ATOMIC = ['count.fetch_add(1)'];
const UNLUCKY: ('A' | 'B')[] = ['A', 'B', 'A', 'B', 'A', 'B'];

export function RaceDemo() {
  const [kind, setKind] = useState<Kind>('plain');
  const [mem, setMem] = useState(0);
  const [th, setTh] = useState<Record<'A' | 'B', Thread>>({ A: { pc: 0, reg: null }, B: { pc: 0, reg: null } });
  const [log, setLog] = useState<Log[]>([]);
  const prog = kind === 'plain' ? PLAIN : ATOMIC;

  const reset = (k: Kind = kind) => {
    setKind(k);
    setMem(0);
    setTh({ A: { pc: 0, reg: null }, B: { pc: 0, reg: null } });
    setLog([]);
  };

  // one step of one thread, on explicit state so a whole sequence can be replayed at once
  const stepOn = (s: State, who: 'A' | 'B'): State => {
    const t = s.th[who];
    if (t.pc >= prog.length) return s;
    let mem = s.mem,
      reg = t.reg,
      text = '';
    if (kind === 'atomic') {
      text = `fetch_add: reads ${mem}, writes ${mem + 1}, as one step`;
      reg = mem;
      mem = mem + 1;
    } else if (t.pc === 0) {
      reg = mem;
      text = `reads count = ${mem}`;
    } else if (t.pc === 1) {
      reg = (reg ?? 0) + 1;
      text = `adds 1 in its register: ${reg}`;
    } else {
      text = `writes ${reg} to count${mem !== (reg ?? 0) - 1 ? ` (count was ${mem})` : ''}`;
      mem = reg ?? 0;
    }
    return { mem, th: { ...s.th, [who]: { pc: t.pc + 1, reg } }, log: [...s.log, { who, text }] };
  };
  const apply = (seq: ('A' | 'B')[]) => {
    let s: State = { mem, th, log };
    for (const w of seq) s = stepOn(s, w);
    setMem(s.mem);
    setTh(s.th);
    setLog(s.log);
  };

  const done = th.A.pc >= prog.length && th.B.pc >= prog.length;

  return (
    <figure className="bp-chart cu-race">
      <h4>Two threads, one counter</h4>
      <p className="bc-sub">You are the scheduler: choose which thread runs its next step</p>
      <div className="cu-heat-bar">
        <div className="gp-seg" role="group" aria-label="Kind of increment">
          <button type="button" aria-pressed={kind === 'plain'} onClick={() => reset('plain')}>
            read, add, write
          </button>
          <button type="button" aria-pressed={kind === 'atomic'} onClick={() => reset('atomic')}>
            atomic
          </button>
        </div>
        {kind === 'plain' && (
          <button
            type="button"
            className="rt-btn"
            onClick={() => {
              let s: State = { mem: 0, th: { A: { pc: 0, reg: null }, B: { pc: 0, reg: null } }, log: [] };
              for (const w of UNLUCKY) s = stepOn(s, w);
              setMem(s.mem);
              setTh(s.th);
              setLog(s.log);
            }}
          >
            Play an unlucky order
          </button>
        )}
        <button type="button" className="rt-btn" onClick={() => reset()}>
          Reset
        </button>
      </div>

      <div className="cu-race-grid">
        {(['A', 'B'] as const).map((who) => (
          <div key={who} className="cu-race-thread">
            <p className="gp-label">Thread {who}</p>
            <ol>
              {prog.map((line, i) => (
                <li key={line} className={i < th[who].pc ? 'done' : i === th[who].pc ? 'next' : undefined}>
                  <code>{line}</code>
                </li>
              ))}
            </ol>
            <p className="cu-reg">
              register: <b>{th[who].reg ?? '–'}</b>
            </p>
            <button type="button" className="rt-btn" disabled={th[who].pc >= prog.length} onClick={() => apply([who])}>
              Run {who}&apos;s next step
            </button>
          </div>
        ))}
        <div className="cu-race-mem">
          <p className="gp-label">count, in memory</p>
          <b>{mem}</b>
        </div>
      </div>

      <ol className="cu-race-log">
        {log.map((l, i) => (
          <li key={i}>
            <b>{l.who}</b> {l.text}
          </li>
        ))}
      </ol>
      <p className="cu-read" role="status">
        {!done
          ? 'Both threads add 1, so count should end at 2.'
          : mem === 2
            ? 'count is 2: correct.' +
              (kind === 'plain' ? ' This order was lucky: one thread finished before the other read.' : '')
            : 'count is 1: one increment was lost. Both threads read 0 before either wrote, so each wrote 1.'}
      </p>
      <figcaption>
        On the GPU nobody chooses the order, and it is thousands of threads, not two. When I launched{' '}
        {COUNTER.expected.toLocaleString('en-US')} threads that each did the plain read, add and write on one counter,
        it ended at <b>{COUNTER.racy}</b>. With the atomic it ended at <b>{COUNTER.atomic.toLocaleString('en-US')}</b>.
      </figcaption>
    </figure>
  );
}
