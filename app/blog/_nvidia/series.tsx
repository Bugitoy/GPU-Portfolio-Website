import Link from 'next/link';
import type { ReactNode } from 'react';

// Building blocks shared by the eight NVIDIA posts. The general post blocks (Toc, Note, Stats, Diagram, Code) come
// from ../_study-talk/ui.

export const NV_SERIES = [
  { slug: 'nvidia', title: 'The map', about: 'What NVIDIA makes, how the pieces fit, and where the money comes from.' },
  {
    slug: 'nvidia-gpus',
    title: 'Every GPU, NV1 to Rubin',
    about: 'All 1,070 GPUs in one atlas you can filter, sort and compare, and the 19 architectures behind them.'
  },
  {
    slug: 'nvidia-data-center',
    title: 'AI factories and racks',
    about: 'Hopper, Blackwell and Rubin; NVLink, networking and the 72-GPU rack; and how the rivals compare.'
  },
  {
    slug: 'nvidia-software',
    title: 'CUDA and the software stack',
    about: 'CUDA-X, TensorRT, Dynamo, Triton (both of them), NeMo and NIM, set against vLLM, SGLang, ROCm and more.'
  },
  {
    slug: 'nvidia-models',
    title: 'Nemotron, open models and agents',
    about: 'The Nemotron family, why NVIDIA publishes its training data, and the agent stack around OpenClaw.'
  },
  {
    slug: 'nvidia-physical-ai',
    title: 'Physical AI and OpenUSD',
    about: 'OpenUSD and Omniverse, Cosmos world models, Isaac and GR00T robots, and self-driving with DRIVE.'
  },
  {
    slug: 'nvidia-gaming',
    title: 'GeForce, RTX and DLSS',
    about: 'Ray tracing hardware, every version of DLSS, and what a gamer actually buys in 2026.'
  },
  {
    slug: 'nvidia-news',
    title: '2026 and what comes next',
    about: 'Every major announcement of 2026, the leadership episode, the results, and the dates and chips ahead.'
  }
] as const;

export type NvSlug = (typeof NV_SERIES)[number]['slug'];

export function NvSeriesNav({ current }: { current: NvSlug }) {
  return (
    <nav className="bp-series nv-series" aria-label="NVIDIA series">
      <p>A guide to NVIDIA · an eight-part series</p>
      <ol>
        {NV_SERIES.map((s, i) => (
          <li key={s.slug}>
            {s.slug === current ? (
              <span aria-current="page">
                <small>Part {i + 1}</small>
                {s.title}
              </span>
            ) : (
              <Link href={`/blog/${s.slug}`}>
                <small>Part {i + 1}</small>
                {s.title}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function NvNext({ to }: { to: NvSlug }) {
  const i = NV_SERIES.findIndex((s) => s.slug === to);
  return (
    <p className="nv-next">
      <strong>Next:</strong>{' '}
      <Link href={`/blog/${to}`}>
        Part {i + 1}: {NV_SERIES[i].title} →
      </Link>
    </p>
  );
}

// a link to another part, optionally to a section of it
export function Part({ to, at, children }: { to: NvSlug; at?: string; children: ReactNode }) {
  return <Link href={`/blog/${to}${at ? `#${at}` : ''}`}>{children}</Link>;
}

export function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

// "Go deeper": where to read more, at the end of a section
export function Deeper({ links }: { links: [href: string, label: string, note?: string][] }) {
  return (
    <aside className="nv-deeper">
      <p>Go deeper</p>
      <ul>
        {links.map(([href, l, note]) => (
          <li key={href}>
            {href.startsWith('/') ? <Link href={href}>{l}</Link> : <Ext href={href}>{l}</Ext>}
            {note && <span> · {note}</span>}
          </li>
        ))}
      </ul>
    </aside>
  );
}

// the eight parts as cards, for the map
export function PartCards() {
  return (
    <ol className="nv-parts bp-wide">
      {NV_SERIES.map((s, i) => (
        <li key={s.slug}>
          <Link href={`/blog/${s.slug}`}>
            <small>Part {i + 1}</small>
            <b>{s.title}</b>
            <span>{s.about}</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
