'use client';

import { useState } from 'react';
import { HIST_BINS, HIST_CELLS } from './data';
import { comma, times } from './fmt';

// The course's histogram kernel, fixed and then sped up one idea at a time, each version timed on my laptop over the
// course's 4,194,304-cell grid. All five give the same histogram, drawn underneath on a log scale.

type V = { id: string; label: string; ms: number; where: string; code: string; note: string };
const BLOCKS = HIST_CELLS / 256;

const VERSIONS: V[] = [
  {
    id: 'global',
    label: 'Atomics on one histogram',
    ms: 2.213,
    where: 'one histogram in global memory, shared by every thread',
    code: `cuda::std::atomic_ref<int> ref(histogram[bin]);
ref.fetch_add(1);`,
    note: `Correct, but all ${comma(HIST_CELLS)} threads queue up on ten counters, and 93% of them want the same one.`
  },
  {
    id: 'private',
    label: 'A private histogram per block',
    ms: 0.283,
    where: `${comma(BLOCKS)} block histograms in global memory, merged at the end`,
    code: `cuda::std::atomic_ref<int> block_ref(block_histogram[bin]);
block_ref.fetch_add(1);
__syncthreads();
if (threadIdx.x < 10) { /* add block_histogram[i] to histogram[i] */ }`,
    note: `Each block counts into its own histogram, so at most 256 threads contend for a counter, then ten threads merge it: ${comma(BLOCKS * 10)} atomics on the shared histogram instead of ${comma(HIST_CELLS)}.`
  },
  {
    id: 'scope',
    label: 'Block-scope atomics',
    ms: 0.251,
    where: 'the same, but the block histogram’s atomics only promise to be seen by the block',
    code: `cuda::atomic_ref<int, cuda::thread_scope_block> block_ref(block_histogram[bin]);
block_ref.fetch_add(1);`,
    note: 'Only threads in the same block ever touch a block histogram, so system scope (other GPUs, the CPU) was a promise nobody needed.'
  },
  {
    id: 'shared',
    label: 'Block histogram in shared memory',
    ms: 0.0808,
    where: 'shared memory: on the SM itself, beside the L1 cache',
    code: `__shared__ int block_histogram[10];
if (threadIdx.x < 10) block_histogram[threadIdx.x] = 0;
__syncthreads();`,
    note: 'The block histogram never needed to leave the SM. In shared memory it costs no trips to global memory, and nothing has to be allocated for it.'
  },
  {
    id: 'cub',
    label: 'cub::BlockHistogram',
    ms: 0.044,
    where: 'shared memory, managed by CUB',
    code: `using histogram_t = cub::BlockHistogram<int, 256, 1, 10, cub::BLOCK_HISTO_ATOMIC>;
__shared__ histogram_t::TempStorage temp_storage;
histogram_t(temp_storage).Histogram(bins, block_histogram);`,
    note: 'The library’s cooperative version of the same idea, and the fastest of all.'
  }
];
const MAX = VERSIONS[0].ms;
const LABELS = HIST_BINS.map((_, i) => `${i * 10}–${i * 10 + 9}°`);
// log scale from 10,000 to 10,000,000 counts
const LOG_MIN = 4,
  LOG_MAX = 7;

export function HistogramLab() {
  const [id, setId] = useState('global');
  const v = VERSIONS.find((x) => x.id === id)!;

  return (
    <figure className="bp-chart cu-hist bp-wide">
      <h4>Five correct histograms, from slowest to fastest</h4>
      <p className="bc-sub">4,194,304 cells into 10 bins · measured on my laptop · pick a version</p>
      <div className="cu-hist-grid">
        <ol className="cu-hist-bars">
          {VERSIONS.map((x) => (
            <li key={x.id}>
              <button type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}>
                <span className="lbl">{x.label}</span>
                <span className="track">
                  <span className="bar" style={{ width: `${(x.ms / MAX) * 75}%` }} />
                  <span className="val" style={{ left: `${(x.ms / MAX) * 75}%` }}>
                    {x.ms >= 0.1 ? `${x.ms.toFixed(2)} ms` : `${(x.ms * 1000).toFixed(0)} µs`}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="cu-hist-read" role="status">
          <p className="gp-label">Where the block counts live</p>
          <p>{v.where}</p>
          <div className="bp-code">
            <pre>
              <code>{v.code}</code>
            </pre>
          </div>
          <p>
            {v.note}
            {v.id !== 'global' && <b> {times(MAX / v.ms)} faster than the first version.</b>}
          </p>
        </div>
      </div>
      <p className="gp-label">The result, the same from every version (log scale)</p>
      <div
        className="cu-hist-out"
        role="img"
        aria-label={`Histogram: ${HIST_BINS.map((c, i) => `${LABELS[i]} ${comma(c)}`).join(', ')}`}
      >
        {HIST_BINS.map((c, i) => (
          <div key={i} className="col">
            <span className="n">{c >= 1e6 ? `${(c / 1e6).toFixed(2)}M` : `${(c / 1e3).toFixed(1)}k`}</span>
            <span
              className="b"
              style={{ height: `${Math.round(((Math.log10(c) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 1000) / 10}%` }}
            />
            <span className="l">{LABELS[i]}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
