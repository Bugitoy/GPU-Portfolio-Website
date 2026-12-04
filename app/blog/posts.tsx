import type { ReactNode } from 'react';

export type Post = {
  slug: string; // becomes the URL: /blog/<slug>
  title: string;
  date: string; // YYYY-MM-DD
  summary: string; // one or two sentences, shown on /blog and in link previews
  thumbnail?: { src: string; alt: string }; // image in public/, e.g. '/blog/my-post.png'; best at 1200×630
  body: ReactNode;
};

// To publish a post, add an entry here, newest first.
export const posts: Post[] = [
  {
    slug: 'hello-world',
    title: 'Hello, world',
    date: '2026-12-04',
    summary: 'A placeholder post. Replace it with your first real one.',
    thumbnail: { src: '/blog/hello-world.svg', alt: 'A GPU die with one core highlighted, beside the title Hello, world' },
    body: (
      <>
        <p>This is a placeholder post so you can see how the blog looks. Edit or remove it in <code>app/blog/posts.tsx</code>.</p>
        <h2>Writing a post</h2>
        <p>Each post is an entry in the <code>posts</code> list with a slug, title, date, summary and body. The body is plain JSX, so paragraphs, headings, lists, links, images and code blocks all work.</p>
        <pre><code>{`const hello = 'world';`}</code></pre>
      </>
    )
  }
];

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function formatDate(date: string): string {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}
