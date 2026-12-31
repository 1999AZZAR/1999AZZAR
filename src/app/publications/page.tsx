import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMeta } from '@/lib/page-meta';
import { ArrowUpRight, FileText } from 'lucide-react';
import CoverPicture from '@/components/ui/cover-picture';
import { PublicationManageEdit, PublicationsManageBar } from '@/components/ui/sponsored-manage';
import { HUB_API_BASE } from '@/lib/sponsored';
import { getPublications, publicationCitation, publicationLink, publicationPdf } from '@/lib/publications';

export const revalidate = 300;

const APEX_BASE = 'https://glassgallery.my.id';

export const metadata: Metadata = pageMeta('/publications', 'Publications', 'Peer-reviewed journal articles co-authored by Azzar Budiyanto, including Smart Farming Mini Edu-Sim, an ESP32 IoT prototype for primary school STEM (JINITA, 2026).');

function formatDate(value: string | null): string {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

export default async function PublicationsPage() {
  const publications = await getPublications();

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': publications.map((p) => ({
      '@type': 'ScholarlyArticle',
      headline: p.title,
      author: p.authors
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean)
        .map((name) => ({ '@type': 'Person', name })),
      isPartOf: p.venue ? { '@type': 'Periodical', name: p.venue } : undefined,
      datePublished: p.published_on || (p.year ? String(p.year) : undefined),
      url: publicationLink(p) || undefined,
      image: p.cover_url || undefined,
    })),
  }).replace(/</g, '\\u003c');

  return (
    <div className="page-container section-spacing">
      {publications.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />}
      <header className="space-y-4 mb-10 max-w-3xl">
        <span className="section-label">Journal</span>
        <h1 className="heading-lg">Publications</h1>
        <p className="text-sm-body">
          Peer-reviewed articles and papers I have co-authored. The ESP32 prototype behind the JINITA paper is written up on the{' '}
          <Link href="/projects/smart-farming-edu-sim" className="text-accent underline">Smart Farming Mini Edu-Sim project page</Link>.
        </p>
        <PublicationsManageBar hubBase={HUB_API_BASE} />
      </header>

      {publications.length === 0 ? (
        <div className="card-surface p-12 text-center">
          <p className="text-sm-body text-text/50">No publications listed yet.</p>
        </div>
      ) : (
        <ol className="space-y-5 max-w-3xl">
          {publications.map((p) => {
            const link = publicationLink(p);
            const pdf = publicationPdf(p);
            const published = formatDate(p.published_on);
            const hasCover = Boolean(p.cover_url && p.cover_width && p.cover_height);
            return (
              <li key={p.id} className="card-surface p-7 flex flex-col sm:flex-row gap-6">
                {hasCover && (
                  <CoverPicture
                    src={p.cover_url as string}
                    avif={p.cover_avif_url}
                    width={p.cover_width as number}
                    height={p.cover_height as number}
                    alt={p.cover_alt || ''}
                    loading="lazy"
                    pictureClassName="block w-full sm:w-56 shrink-0"
                    className="w-full h-auto border border-border"
                  />
                )}
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="mono-meta text-accent">{p.venue || 'Publication'}</span>
                    {published && <span className="mono-meta text-[0.55rem]">{published}</span>}
                  </div>
                  <h2 className="heading-md !text-base">
                    {link ? (
                      <a href={link} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                        {p.title}
                      </a>
                    ) : (
                      p.title
                    )}
                  </h2>
                  {p.authors && <p className="text-sm-body text-text/70">{p.authors}</p>}
                  {publicationCitation(p) && <p className="mono-meta text-[0.6rem]">{publicationCitation(p)}</p>}
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {link && (
                      <a href={link} target="_blank" rel="noopener noreferrer" className="chip inline-flex items-center gap-1">
                        {p.doi ? `DOI ${p.doi}` : 'Article page'} <ArrowUpRight size={12} />
                      </a>
                    )}
                    {pdf && (
                      <a href={pdf} target="_blank" rel="noopener noreferrer" className="chip inline-flex items-center gap-1">
                        <FileText size={12} /> PDF
                      </a>
                    )}
                    <span className="ml-auto">
                      <PublicationManageEdit hubBase={HUB_API_BASE} id={p.id} />
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
