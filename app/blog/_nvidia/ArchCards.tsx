'use client';

import { useMemo } from 'react';
import { ARCHS } from './gpus';
import { setLab, useGpus } from './lab';

// Every NVIDIA architecture from NV1 to Feynman, as a strip of cards in launch order. "Show its GPUs" filters the
// GPU lab to that architecture and scrolls to it.

export function ArchCards() {
  const data = useGpus();
  const count = useMemo(() => {
    const c = new Map<string, number>();
    if (data && data !== 'error') for (const g of data.list) c.set(g.arch, (c.get(g.arch) ?? 0) + 1);
    return c;
  }, [data]);

  function show(arch: string) {
    setLab({ arch, segs: [], q: '', sort: 'date', desc: false });
    const lab = document.getElementById('lab');
    if (!lab) return;
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    lab.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  }

  return (
    <div className="nv-archs bp-wide">
      <ol aria-label="NVIDIA GPU architectures, oldest first">
        {ARCHS.map((a) => (
          <li key={a.name} className={a.plan ? 'plan' : undefined}>
            <p className="yrs">{a.years}</p>
            <h4>{a.name}</h4>
            <p className="after">{a.after ? `Named after ${a.after}` : 'NVIDIA’s first chip'}</p>
            <p>{a.brought}</p>
            <p className="chips">{a.chips}</p>
            {!a.plan && (
              <button type="button" className="rt-btn" onClick={() => show(a.name)}>
                {count.get(a.name) ? `Show its ${count.get(a.name)} GPUs` : 'Show its GPUs'}
              </button>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
