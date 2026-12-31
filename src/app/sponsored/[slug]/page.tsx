import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CoverPicture from '@/components/ui/cover-picture';
import SponsoredBody from '@/components/ui/sponsored-body';
import { SponsoredManageBar } from '@/components/ui/sponsored-manage';
import { OG_IMAGE } from '@/lib/page-meta';
import {
  HUB_API_BASE,
  getSponsoredPost,
  guessLang,
  isSponsored,
  isValidPreviewToken,
  postLabel,
  readingMinutes,
  type SponsoredPost,
} from '@/lib/sponsored';

export const revalidate = 300;

const APEX_BASE = 'https://glassgallery.my.id';

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function formatDate(value: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

async function loadPost(params: Params, searchParams: SearchParams): Promise<SponsoredPost | null> {
  const { slug } = await params;
  const { preview } = await searchParams;
  return getSponsoredPost(slug, isValidPreviewToken(preview) ? preview : undefined);
}

function coverImage(post: SponsoredPost) {
  if (!post.cover_url || !post.cover_width || !post.cover_height) return null;
  return { url: post.cover_url, width: post.cover_width, height: post.cover_height, alt: post.cover_alt || post.title };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}): Promise<Metadata> {
  const post = await loadPost(params, searchParams);
  if (!post) return { title: 'Not found', robots: { index: false, follow: false } };
  const url = `${APEX_BASE}/sponsored/${post.slug}`;
  const image = coverImage(post) ?? OG_IMAGE;
  const description = post.excerpt || undefined;
  return {
    title: post.title.length > 42 ? { absolute: post.title } : `${post.title} — ${postLabel(post)}`,
    description,
    alternates: { canonical: url },
    robots: post.preview ? { index: false, follow: false } : undefined,
    authors: post.author_name ? [{ name: post.author_name }] : undefined,
    openGraph: {
      type: 'article',
      url,
      siteName: 'Azzar Budiyanto Portfolio',
      title: post.title,
      description,
      images: [image],
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at || undefined,
      authors: post.author_name ? [post.author_name] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
      images: [{ url: image.url, alt: image.alt }],
    },
  };
}

export default async function SponsoredPostPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const post = await loadPost(params, searchParams);
  if (!post) notFound();

  const sponsored = isSponsored(post);
  const label = postLabel(post);
  const published = formatDate(post.published_at);
  const minutes = readingMinutes(post.body);
  const lang = guessLang(`${post.title} ${post.body}`);
  const cover = coverImage(post);
  const url = `${APEX_BASE}/sponsored/${post.slug}`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || undefined,
    url,
    mainEntityOfPage: url,
    inLanguage: lang,
    image: cover ? [cover.url] : undefined,
    datePublished: post.published_at || undefined,
    dateModified: post.updated_at || undefined,
    author: post.author_name ? { '@type': 'Person', name: post.author_name } : undefined,
    publisher: { '@type': 'Person', name: 'Azzar Budiyanto', url: APEX_BASE },
  }).replace(/</g, '\\u003c');

  const meta = [post.author_name ? `By ${post.author_name}` : 'Guest contribution', published, `${minutes} min read`]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="page-container section-spacing">
      {!post.preview && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <article className="max-w-3xl space-y-8">
        <header className="space-y-4">
          {post.preview && (
            <p role="status" className="mono-meta text-[0.65rem] border border-accent text-accent px-4 py-3">
              Preview: this post is not published yet. Only people with this link can see it.
            </p>
          )}
          <SponsoredManageBar hubBase={HUB_API_BASE} slug={post.slug} />
          <Link href="/sponsored" className="mono-meta text-[0.6rem] hover:text-accent transition-colors block">
            ← Guest and sponsored posts
          </Link>
          <span className="section-label">{label}</span>
          <h1 className="heading-lg" lang={lang}>
            {post.title}
          </h1>
          <p className="mono-meta">{meta}</p>
          <p className="text-sm-body text-text/60 border-l-2 border-accent pl-4">
            {sponsored
              ? 'This is a paid guest contribution. It does not represent my own work or an endorsement.'
              : 'This is a guest contribution. The views and any products it mentions are the author’s own.'}
          </p>
        </header>

        {cover && (
          <CoverPicture
            src={cover.url}
            avif={post.cover_avif_url}
            width={cover.width}
            height={cover.height}
            alt={cover.alt}
            fetchPriority="high"
            className="w-full h-auto border border-border"
          />
        )}

        <div lang={lang}>
          <SponsoredBody body={post.body} linkRel={post.link_rel} />
        </div>

        <footer className="pt-8 border-t border-border">
          <Link href="/write-for-us" className="text-sm-body text-accent hover:underline">
            Want to publish here? Read the guidelines →
          </Link>
        </footer>
      </article>
    </div>
  );
}
