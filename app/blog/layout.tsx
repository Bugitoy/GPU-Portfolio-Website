import SiteHeader from '@/components/SiteHeader';

// shared frame for /blog and every post: same header as the teardown, its own scroll container
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="blog">
      <SiteHeader page="blog" />
      <main className="blog-main">{children}</main>
    </div>
  );
}
