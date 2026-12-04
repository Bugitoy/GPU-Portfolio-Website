import Link from 'next/link';

// shared frame for /blog and every post: same header as the teardown, its own scroll container
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="blog">
      <header className="site-header">
        <Link href="/" className="brand">
          <b>LEFIKA MOALOSI</b>
          <span>Blog</span>
        </Link>
        <nav className="site-links" aria-label="Links">
          <Link href="/">Portfolio</Link>
          <a href="https://github.com/Bugitoy" target="_blank" rel="noopener">
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/lefikamoalosi/" target="_blank" rel="noopener">
            LinkedIn
          </a>
          <a href="mailto:lefikatmoalosi@gmail.com">Email</a>
        </nav>
      </header>
      <main className="blog-main">{children}</main>
    </div>
  );
}
