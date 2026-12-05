import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Lightbox from '../Lightbox';
import { formatDate, getPost, posts } from '../posts';

type Props = { params: Promise<{ slug: string }> };

// prerender every post at build time; any other slug is a 404
export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  return {
    title: `${post.title} - Lefika Moalosi`,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: post.thumbnail ? { images: [{ url: post.thumbnail.src, alt: post.thumbnail.alt }] } : undefined
  };
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return (
    <article>
      <Link href="/blog" className="blog-back">
        ← All posts
      </Link>
      <time className="blog-kick" dateTime={post.date}>
        {formatDate(post.date)}
      </time>
      <h1 className="blog-ttl">{post.title}</h1>
      {post.thumbnail && (
        <img className="blog-hero" src={post.thumbnail.src} alt={post.thumbnail.alt} width={1200} height={630} />
      )}
      <div className="blog-body">{post.body}</div>
      <Lightbox />
    </article>
  );
}
