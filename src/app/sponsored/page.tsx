import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import CoverPicture from '@/components/ui/cover-picture';
import { SponsoredManageBar, SponsoredManageEdit } from '@/components/ui/sponsored-manage';
import { HUB_API_BASE, getSponsoredPosts, postLabel } from '@/lib/sponsored';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Guest and sponsored posts',
  description: 'Articles by guest authors on glassgallery.my.id. Paid posts are labelled sponsored.',
  alternates: { canonical: 'https://glassgallery.my.id/sponsored' },
};

export default async function SponsoredIndexPage() {
  const posts = await getSponsoredPosts();

  return (
    <div className="page-container section-spacing">
      <header className="space-y-4 mb-10 max-w-3xl">
        <span className="section-label">Guest posts</span>
        <h1 className="heading-lg">Guest and sponsored posts</h1>
        <p className="text-sm-body">
          Articles by guest authors. Paid ones are labelled sponsored, and none of them are my own work.{' '}
          <Link href="/write-for-us" className="text-accent hover:underline">
            Write for us
          </Link>
          .
        </p>
        <SponsoredManageBar hubBase={HUB_API_BASE} />
      </header>

      {posts.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <p className="text-sm-body text-text/50">No guest contributions yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {posts.map((post) => (
            <div key={post.slug} className="relative">
              <Link
                href={`/sponsored/${post.slug}`}
                className="card-surface p-7 flex flex-col justify-between min-h-[200px] h-full group"
              >
                <div>
                  {post.cover_url && post.cover_width && post.cover_height && (
                    <CoverPicture
                      src={post.cover_url}
                      avif={post.cover_avif_url}
                      width={post.cover_width}
                      height={post.cover_height}
                      alt=""
                      loading="lazy"
                      className="w-full h-auto border border-border mb-5"
                    />
                  )}
                  <div className="flex justify-between items-start mb-4">
                    <span className="mono-meta text-accent">{postLabel(post).toLowerCase()}</span>
                    <ArrowUpRight
                      size={16}
                      className="text-text/30 group-hover:text-accent transition-all"
                      strokeWidth={1.5}
                    />
                  </div>
                  <h2 className="heading-md !text-base group-hover:text-accent transition-colors mb-3">
                    {post.title}
                  </h2>
                  {post.excerpt && <p className="text-sm-body text-text/60">{post.excerpt}</p>}
                </div>
                {post.author_name && (
                  <p className="mono-meta text-[0.55rem] mt-6 pt-4 border-t border-border">By {post.author_name}</p>
                )}
              </Link>
              <SponsoredManageEdit hubBase={HUB_API_BASE} slug={post.slug} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
