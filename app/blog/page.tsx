import type { Metadata } from 'next';
import Link from 'next/link';
import { formatDate, posts } from './posts';

export const metadata: Metadata = {
  title: 'Blog - Lefika Moalosi',
  description: 'Writing by Lefika Moalosi on software, graphics, GPU computing and chip design.',
  alternates: { canonical: '/blog' }
};

export default function BlogIndex() {
  const listed = posts.filter((p) => !p.unlisted);
  return (
    <>
      <Link href="/" className="blog-back">
        ← Portfolio
      </Link>
      <p className="blog-kick">Notes &amp; write-ups</p>
      <h1 className="blog-ttl">Blog</h1>
      {listed.length === 0 ? (
        <p className="blog-empty">No posts yet. Check back soon.</p>
      ) : (
        <ul className="blog-list">
          {listed.map((p) => (
            <li key={p.slug} className={p.thumbnail ? 'has-thumb' : undefined}>
              {p.thumbnail && (
                <Link href={`/blog/${p.slug}`} className="blog-thumb" tabIndex={-1} aria-hidden="true">
                  <picture>
                    {/* beside the text (960px and up) the squarer card image fits; above it, the wide one */}
                    {p.thumbnail.card && <source media="(min-width: 960px)" srcSet={p.thumbnail.card} />}
                    <img src={p.thumbnail.src} alt="" width={1200} height={630} loading="lazy" />
                  </picture>
                </Link>
              )}
              <div>
                <time dateTime={p.date}>{formatDate(p.date)}</time>
                <h2>
                  <Link href={`/blog/${p.slug}`}>{p.title}</Link>
                </h2>
                <p>{p.summary}</p>
                {p.series && (
                  <ol className="blog-parts" aria-label={`${p.series.length}-part series`}>
                    {p.series.map((s, i) => (
                      <li key={s.slug}>
                        <Link href={`/blog/${s.slug}`}>
                          <small>Part {i + 1}</small>
                          {s.title}
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
