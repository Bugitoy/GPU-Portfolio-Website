import Link from 'next/link';
import { EMAIL_HREF } from './contact';

// The header on every page. On the home page the name is plain text and the first link goes to the blog;
// on the blog the name links home and the first link goes back to the portfolio.
export default function SiteHeader({ page }: { page: 'home' | 'blog' }) {
  const name = <b>LEFIKA MOALOSI</b>;
  return (
    <header className="site-header">
      {page === 'home' ? (
        <div className="brand">
          {name}
          <span>Portfolio — an Nvidia 5090 gpu teardown</span>
        </div>
      ) : (
        <Link href="/" className="brand">
          {name}
          <span>Blog</span>
        </Link>
      )}
      <nav className="site-links" aria-label="Links">
        {page === 'home' ? <Link href="/blog">Blog</Link> : <Link href="/">Portfolio</Link>}
        <a href="https://github.com/Bugitoy" target="_blank" rel="noopener">
          GitHub
        </a>
        <a href="https://www.linkedin.com/in/lefikamoalosi/" target="_blank" rel="noopener">
          LinkedIn
        </a>
        <a href={EMAIL_HREF} target="_blank" rel="noopener">
          Email
        </a>
      </nav>
    </header>
  );
}
