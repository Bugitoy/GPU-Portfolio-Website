import Link from 'next/link';
import type { ReactNode } from 'react';
import { highlightCpp, highlightPython } from '../highlight';

// building blocks shared by the four Study-Talk posts. The _ prefix keeps this folder out of routing.

export const SERIES = [
  { slug: 'study-talk', title: 'The tour and the architecture' },
  { slug: 'study-talk-codebase', title: 'A field guide to the codebase' },
  { slug: 'study-talk-features', title: 'How each feature works' },
  { slug: 'study-talk-setup', title: 'Running it locally' }
] as const;

export type SeriesSlug = (typeof SERIES)[number]['slug'];

export function SeriesNav({ current }: { current: SeriesSlug }) {
  return (
    <nav className="bp-series" aria-label="Study-Talk series">
      <p>Study-Talk · a four-part series</p>
      <ol>
        {SERIES.map((s, i) => (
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

export function NextPart({ to }: { to: SeriesSlug }) {
  const i = SERIES.findIndex((s) => s.slug === to);
  return (
    <p>
      <strong>Next:</strong>{' '}
      <Link href={`/blog/${to}`}>
        Part {i + 1}: {SERIES[i].title} →
      </Link>
    </p>
  );
}

export function Toc({ items }: { items: [id: string, label: string][] }) {
  return (
    <nav className="bp-toc" aria-label="Contents">
      <p>Contents</p>
      <ol>
        {items.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`}>{label}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// screenshot sizes, so the browser reserves the right space before each image loads
const SHOTS = {
  home: [1147, 1301],
  meetups: [1163, 1318],
  'sign-in': [1163, 1319],
  'study-groups': [907, 927],
  'create-study-group': [1160, 1282],
  'call-setup': [1400, 744],
  'meeting-room': [1149, 1318],
  leaderboard: [1228, 928],
  'compete-create-room': [1400, 1075],
  'choose-topic': [1400, 1075],
  'create-quiz': [904, 824],
  'quiz-room': [1400, 747],
  'quiz-question': [1400, 835],
  'quiz-results': [1319, 928],
  confessions: [1145, 1317],
  'confession-comments': [1400, 945],
  'new-confession': [1400, 1071],
  universities: [1147, 1316],
  talk: [941, 928],
  pricing: [1148, 1317]
} as const;

export type ShotName = keyof typeof SHOTS;

export function Shot({ name, alt, children }: { name: ShotName; alt: string; children?: ReactNode }) {
  const [w, h] = SHOTS[name];
  const src = `/blog/study-talk/${name}.webp`;
  return (
    <figure className="bp-fig">
      <a href={src} data-lightbox aria-label={`${alt} (opens the full-size screenshot)`}>
        <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
      </a>
      {children && <figcaption>{children}</figcaption>}
    </figure>
  );
}

export function Gallery({ three, children }: { three?: boolean; children: ReactNode }) {
  return <div className={three ? 'bp-gallery three' : 'bp-gallery'}>{children}</div>;
}

export function Note({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <aside className="bp-note">
      {label && <span className="k">{label}</span>}
      {children}
    </aside>
  );
}

// a link from a feature in Part 1 to its full explanation in Part 3
export function HowItWorks({ id, label = 'How it works, in full' }: { id: string; label?: string }) {
  return (
    <p className="bp-how">
      <Link href={`/blog/study-talk-features#${id}`}>{label} →</Link>
    </p>
  );
}

// `lang="python"` or `lang="cpp"` colours the code (see app/blog/highlight.tsx); without it the block is plain
export function Code({ file, lang, children }: { file?: string; lang?: 'python' | 'cpp'; children: string }) {
  return (
    <div className="bp-code">
      {file && <span>{file}</span>}
      <pre className={lang ? 'hl' : undefined}>
        <code>
          {lang === 'python' ? highlightPython(children) : lang === 'cpp' ? highlightCpp(children) : children}
        </code>
      </pre>
    </div>
  );
}

export function Stats({ items }: { items: [value: string, label: string][] }) {
  return (
    <div className="bp-stats">
      {items.map(([v, l]) => (
        <div key={l}>
          <b>{v}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  );
}

export function Diagram({
  caption,
  wide = true,
  children
}: {
  caption: ReactNode;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <figure className={wide ? 'bp-diagram bp-wide' : 'bp-diagram'}>
      <div className="scroll">{children}</div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
