import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SponsoredBody from '@/components/ui/sponsored-body';
import { SponsoredManageBar } from '@/components/ui/sponsored-manage';
import { HUB_API_BASE, getSponsoredPost } from '@/lib/sponsored';

export const revalidate = 300;

const APEX_BASE = 'https://glassgallery.my.id';

type Params = Promise<{ slug: string }>;

function formatDate(value: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getSponsoredPost(slug);
  if (!post) return { title: 'Not found', robots: { index: false, follow: false } };
  const url = `${APEX_BASE}/sponsored/${post.slug}`;
  return {
    title: `${post.title} — Sponsored`,
    description: post.excerpt || undefined,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title: post.title, description: post.excerpt || undefined },
  };
}

export default async function SponsoredPostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = await getSponsoredPost(slug);
  if (!post) notFound();

  const published = formatDate(post.published_at);

  return (
    <main className="page-container section-spacing">
      <article className="max-w-3xl space-y-8">
        <header className="space-y-4">
          <SponsoredManageBar hubBase={HUB_API_BASE} slug={post.slug} />
          <Link href="/sponsored" className="mono-meta text-[0.6rem] hover:text-accent transition-colors block">
            ← All sponsored posts
          </Link>
          <span className="section-label">Sponsored</span>
          <h1 className="heading-lg">{post.title}</h1>
          <p className="mono-meta">
            {post.author_name ? `By ${post.author_name}` : 'Guest contribution'}
            {published ? ` · ${published}` : ''}
          </p>
          <p className="text-sm-body text-text/60 border-l-2 border-accent pl-4">
            This is a paid guest contribution. It does not represent my own work or an endorsement.
          </p>
        </header>

        <SponsoredBody body={post.body} linkRel={post.link_rel} />

        <footer className="pt-8 border-t border-border">
          <Link href="/write-for-us" className="text-sm-body text-accent hover:underline">
            Want to publish here? Read the guidelines →
          </Link>
        </footer>
      </article>
    </main>
  );
}
