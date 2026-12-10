import Link from 'next/link';
import type { ReactNode } from 'react';
import type { NvSlug } from './series';

// Static figures for the NVIDIA series (no state, rendered on the server).

// ---------------------------------------------------------------------------------------------- the stack

const STACK: { layer: string; what: string; to: NvSlug; at?: string }[] = [
  {
    layer: 'Uses',
    what: 'Games, film and design, chatbots and coding agents, robots, cars, factories, drug discovery, weather',
    to: 'nvidia'
  },
  {
    layer: 'Models',
    what: 'Nemotron · Cosmos · Isaac GR00T · Alpamayo · BioNeMo · Earth-2, packaged as NIM microservices',
    to: 'nvidia-models'
  },
  {
    layer: 'Platforms',
    what: 'Omniverse · Isaac · DRIVE · Clara · Holoscan · Metropolis · Aerial · RTX (DLSS, Reflex)',
    to: 'nvidia-physical-ai'
  },
  {
    layer: 'AI software',
    what: 'NeMo · Megatron · TensorRT and TensorRT-LLM · Dynamo and Dynamo Triton · NIM',
    to: 'nvidia-software',
    at: 'inference'
  },
  {
    layer: 'CUDA-X libraries',
    what: 'cuBLAS · cuDNN · CUTLASS · NCCL · cuDF · cuOpt · cuQuantum · Warp · hundreds more',
    to: 'nvidia-software',
    at: 'cuda-x'
  },
  { layer: 'CUDA', what: 'The compiler, runtime and driver that every layer above sits on', to: 'nvidia-software' },
  {
    layer: 'Systems',
    what: 'Vera Rubin NVL72 · HGX · DGX · DGX Spark · DGX Station · Jetson · DRIVE AGX · RTX PCs',
    to: 'nvidia-data-center',
    at: 'rack'
  },
  {
    layer: 'Networking',
    what: 'NVLink and NVLink Switch · InfiniBand · Spectrum-X Ethernet · ConnectX SuperNICs · BlueField DPUs',
    to: 'nvidia-data-center',
    at: 'network'
  },
  {
    layer: 'Chips',
    what: 'GPUs (GeForce, RTX PRO, Rubin) · CPUs (Grace, Vera) · DPUs · switches · the Groq 3 LPU',
    to: 'nvidia-gpus'
  }
];

export function StackDiagram() {
  return (
    <figure className="nv-stack bp-wide">
      <ol>
        {STACK.map((s, i) => (
          <li key={s.layer} style={{ ['--i' as string]: i }}>
            <Link href={`/blog/${s.to}${s.at ? `#${s.at}` : ''}`}>
              <b>{s.layer}</b>
              <span>{s.what}</span>
            </Link>
          </li>
        ))}
      </ol>
      <figcaption>
        NVIDIA&apos;s stack, from silicon at the bottom to what people use at the top. Every layer is something NVIDIA
        sells or gives away; each one links to the part of this series that explains it.
      </figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------------------------------------- timelines

export type Moment = { when: string; title: ReactNode; body?: ReactNode; tag?: string };

// `wide` gives the date column room for full dates such as "Dec 15, 2025"
export function Timeline({ items, label, wide }: { items: Moment[]; label: string; wide?: boolean }) {
  return (
    <ol className={wide ? 'nv-time wide' : 'nv-time'} aria-label={label}>
      {items.map((m, i) => (
        <li key={i} className={m.tag}>
          <time>{m.when}</time>
          <div>
            <b>{m.title}</b>
            {m.body && <p>{m.body}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------------------------------------- spec table

// a comparison table: first column is the row label, the rest are values
export function SpecTable({
  head,
  rows,
  caption,
  wide
}: {
  head: string[];
  rows: ReactNode[][];
  caption?: ReactNode;
  wide?: boolean;
}) {
  return (
    <figure className={wide ? 'nv-table bp-wide' : 'nv-table'}>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              {head.map((h, i) => (
                <th key={i} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) =>
                  j === 0 ? (
                    <th key={j} scope="row">
                      {c}
                    </th>
                  ) : (
                    <td key={j}>{c}</td>
                  )
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
