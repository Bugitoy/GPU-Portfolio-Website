import type { Metadata } from 'next';
import Link from 'next/link';
import { formatDate, posts } from './posts';

export const metadata: Metadata = {
  title: 'Blog - Lefika Moalosi',
  description: 'Writing by Lefika Moalosi on software, graphics, GPU computing and chip design.'
};

export default function BlogIndex() {
  return (
    <>
      <Link href="/" className="blog-back">← Portfolio</Link>
      <p className="blog-kick">Notes &amp; write-ups</p>
      <h1 className="blog-ttl">Blog</h1>
      {posts.length === 0 ? (
        <p className="blog-empty">No posts yet. Check back soon.</p>
      ) : (
        <ul className="blog-list">
          {posts.map((p) => (
            <li key={p.slug}>
              <time dateTime={p.date}>{formatDate(p.date)}</time>
              <h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2>
              <p>{p.summary}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
