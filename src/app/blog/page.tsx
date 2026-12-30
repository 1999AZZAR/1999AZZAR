import { Newspaper, ArrowUpRight, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import BlogHeader from '@/components/ui/blog-header';
import BlogFooter from '@/components/ui/blog-footer';
import { PostGridSkeleton } from '@/components/ui/skeletons';
import { OG_IMAGE } from '@/lib/page-meta';

export const revalidate = 3600;
export const dynamic = 'force-dynamic';

const WP_FEED = 'https://wp.glassgallery.my.id/feed/';
const WP_BASE = 'https://wp.glassgallery.my.id';
const APEX_BASE = 'https://glassgallery.my.id';

const ENTITY_MAP: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };

function decodeEntities(input: string): string {
  return input
    .replace(/^<!\[CDATA\[|\]\]>$/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => safeCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => safeCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITY_MAP[name.toLowerCase()] ?? m);
}

function safeCodePoint(code: number): string {
  return Number.isInteger(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
}

async function getArchiveTotal(): Promise<number | null> {
  try {
    const res = await fetch(`${WP_BASE}/wp-json/wp/v2/posts?per_page=1&_fields=id`, { next: { revalidate: 3600 } });
    const total = Number(res.headers.get('x-wp-total'));
    return Number.isFinite(total) && total > 0 ? total : null;
  } catch {
    return null;
  }
}

type Post = {
  title: string;
  link: string;
  pubDate: string;
  contentSnippet: string;
};

async function getBlogPosts(): Promise<Post[]> {
  try {
    const res = await fetch(WP_FEED, { next: { revalidate: 3600 } });
    const xml = await res.text();
    const items: Post[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
    let match;
    while ((match = itemRegex.exec(xml)) !== null) {
      const block = match[1];
      const get = (tag: string) => {
        const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
        return m ? m[1].trim() : '';
      };
      const title = get('title');
      const link = get('link');
      const pubDate = get('pubDate');
      const content = get('content:encoded') || get('description');
      items.push({
        title: decodeEntities(title) || 'Untitled',
        link: decodeEntities(link) || '#',
        pubDate,
        contentSnippet: decodeEntities(decodeEntities(content).replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim().substring(0, 200),
      });
    }
    return items;
  } catch (error) {
    console.error('Error fetching blog feed:', error);
    return [];
  }
}

export function generateMetadata(): Metadata {
  const title = 'Articles — Wong Edan\'s | IoT, Infrastructure & Engineering';
  const description = 'Tech news and notes on IoT, infrastructure and engineering from Wong Edan\'s, produced by Mema, the automated writing pipeline Azzar Budiyanto built and runs.';
  return {
    title,
    description,
    keywords: ['Azzar Budiyanto', 'Wong Edan', 'IoT', 'Infrastructure', 'Networking', 'Embedded Systems', 'DevOps'],
    authors: [{ name: 'Azzar Budiyanto', url: `${APEX_BASE}/about` }],
    creator: 'Azzar Budiyanto',
    publisher: 'Azzar Budiyanto',
    alternates: {
      canonical: `${APEX_BASE}/blog`,
      types: { 'application/rss+xml': WP_FEED },
    },
    openGraph: {
      type: 'website',
      url: `${APEX_BASE}/blog`,
      siteName: 'Azzar Budiyanto Portfolio',
      title,
      description,
      locale: 'en_US',
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      creator: '@siapa_hayosiapa',
      images: [OG_IMAGE.url],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
  };
}

function buildItemListJsonLd(posts: Post[]): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${APEX_BASE}/blog#itemlist`,
    name: 'Wong Edan\'s — latest articles',
    description: 'Latest articles from Wong Edan\'s on infrastructure, IoT and engineering.',
    url: `${APEX_BASE}/blog`,
    numberOfItems: posts.length,
    itemListElement: posts.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: p.link,
      name: p.title,
    })),
  });
}

function buildBlogPersonJsonLd(): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${APEX_BASE}/#person`,
    name: 'Azzar Budiyanto',
    url: `${APEX_BASE}/about`,
    sameAs: [
      'https://github.com/1999azzar',
      'https://www.linkedin.com/in/azzar-budiyanto/',
      'https://x.com/siapa_hayosiapa',
      'https://medium.com/@azzar_budiyanto',
      'https://orcid.org/0009-0003-6856-7820',
      'https://www.instagram.com/azzar_budiyanto/',
      'https://devpost.com/1999AZZAR',
      'https://www.youtube.com/channel/UCZjCSB4jkUY06-Nh0B2_VHw',
      'https://gist.github.com/1999AZZAR',
    ],
  });
}

const BLOG_PAGE_SIZE = 6;

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1);
  return (
    <div className="page-container">
      <BlogHeader />

      <p className="text-sm-body mb-10 max-w-2xl">
        Tech news and notes, written by Mema, the automated writing pipeline that{' '}
        <Link href="/about" className="text-accent hover:underline">Azzar Budiyanto</Link> built and runs.
        Full articles on{' '}
        <a href={WP_BASE} target="_blank" rel="noopener noreferrer me" className="text-accent hover:underline">
          Wong Edan&apos;s ↗
        </a>.
      </p>

      <Suspense fallback={<PostGridSkeleton count={6} />}>
        <BlogPosts page={page} />
      </Suspense>
    </div>
  );
}

async function BlogPosts({ page }: { page: number }) {
  const [posts, archiveTotal] = await Promise.all([getBlogPosts(), getArchiveTotal()]);
  const itemListJsonLd = buildItemListJsonLd(posts);
  const personJsonLd = buildBlogPersonJsonLd();
  const totalPages = Math.max(1, Math.ceil(posts.length / BLOG_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedPosts = posts.slice((safePage - 1) * BLOG_PAGE_SIZE, safePage * BLOG_PAGE_SIZE);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: itemListJsonLd }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd }} />

      {posts.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <Newspaper size={32} className="mx-auto mb-4 text-text/30" strokeWidth={1.5} />
          <p className="text-sm-body text-text/50">
            No articles yet. Visit{' '}
            <a href={WP_FEED} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{WP_FEED}</a>.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pagedPosts.map((post, index) => (
            <a key={(safePage - 1) * BLOG_PAGE_SIZE + index} href={post.link} target="_blank" rel="noopener noreferrer me"
              className="card-surface p-7 flex flex-col justify-between min-h-[260px] group"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="mono-meta text-accent">#{String((safePage - 1) * BLOG_PAGE_SIZE + index + 1).padStart(2, '0')}</span>
                  <ArrowUpRight size={16} className="text-text/30 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" strokeWidth={1.5} />
                </div>
                <h3 className="heading-md !text-base group-hover:text-accent transition-colors mb-3">{post.title}</h3>
                <p className="text-sm-body text-text/60">
                  {post.contentSnippet}{post.contentSnippet.length >= 200 ? '…' : ''}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                <span className="mono-meta text-[0.55rem] flex items-center gap-1.5">
                  <Calendar size={10} />
                  {post.pubDate ? new Date(post.pubDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                </span>
                <span className="mono-meta text-[0.5rem]">wong edan&apos;s</span>
              </div>
            </a>
          ))}
        </div>
      )}

      <BlogFooter feed={WP_FEED} base={WP_BASE} total={posts.length} archiveTotal={archiveTotal} totalPages={totalPages} safePage={safePage} />
    </>
  );
}
