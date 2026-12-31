import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { pageMeta } from '@/lib/page-meta';
import { FEATURED_PROJECTS, getFeaturedProject, type FeaturedProject } from '@/lib/featured-projects';

const APEX_BASE = 'https://glassgallery.my.id';

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return FEATURED_PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = getFeaturedProject(slug);
  if (!project) return { title: 'Not found', robots: { index: false, follow: false } };
  return {
    ...pageMeta(`/projects/${project.slug}`, project.metaTitle, project.description),
    title: { absolute: project.metaTitle },
    keywords: project.keywords,
  };
}

function absolute(href: string): string {
  return href.startsWith('/') ? `${APEX_BASE}${href}` : href;
}

function projectJsonLd(project: FeaturedProject): string {
  const url = `${APEX_BASE}/projects/${project.slug}`;
  const author = { '@id': `${APEX_BASE}/#person` };
  const main: Record<string, unknown> = {
    '@type': project.schemaType,
    '@id': `${url}#project`,
    name: project.name,
    description: project.description,
    url,
    keywords: project.keywords.join(', '),
    sameAs: project.links.filter((l) => !l.href.startsWith('/')).map((l) => l.href),
  };
  if (project.schemaType === 'SoftwareApplication') {
    Object.assign(main, {
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Linux, macOS, Windows',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author,
    });
  } else if (project.schemaType === 'SoftwareSourceCode') {
    Object.assign(main, {
      codeRepository: project.codeRepository,
      programmingLanguage: project.programmingLanguage,
      runtimePlatform: 'Arduino',
      license: project.license,
      author,
    });
  } else {
    Object.assign(main, { member: author });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      main,
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: project.metaTitle,
        about: { '@id': `${url}#project` },
        author,
        isPartOf: { '@id': `${APEX_BASE}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: APEX_BASE },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: `${APEX_BASE}/projects` },
          { '@type': 'ListItem', position: 3, name: project.name, item: url },
        ],
      },
    ],
  }).replace(/</g, '\\u003c');
}

export default async function FeaturedProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getFeaturedProject(slug);
  if (!project) notFound();

  const others = FEATURED_PROJECTS.filter((p) => p.slug !== project.slug);

  return (
    <article className="page-container section-spacing">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: projectJsonLd(project) }} />

      <nav aria-label="Breadcrumb" className="mono-meta text-[0.65rem] mb-8">
        <Link href="/projects" className="hover:text-accent underline">Projects</Link>
        <span className="mx-2 text-text/40">/</span>
        <span>{project.name}</span>
      </nav>

      <header className="space-y-5 mb-12 max-w-3xl">
        <span className="section-label">{project.kicker}</span>
        <h1 className="heading-lg">{project.title}</h1>
        <p className="text-lg text-text leading-relaxed">{project.summary}</p>
      </header>

      <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-14 max-w-4xl">
        {project.facts.map((fact) => (
          <div key={fact.label} className="card-surface p-5">
            <dt className="stat-label">{fact.label}</dt>
            <dd className="font-body text-sm text-text mt-1">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className="space-y-12 max-w-3xl">
        {project.sections.map((section) => (
          <section key={section.heading} className="space-y-4">
            <h2 className="heading-md">{section.heading}</h2>
            {section.paragraphs?.map((p) => (
              <p key={p.slice(0, 40)} className="text-sm-body">{p}</p>
            ))}
            {section.bullets && (
              <ul className="list-disc pl-5 space-y-2 text-sm-body">
                {section.bullets.map((b) => <li key={b.slice(0, 40)}>{b}</li>)}
              </ul>
            )}
            {section.code && (
              <pre className="card-surface p-5 overflow-x-auto text-[0.8rem] leading-relaxed">
                <code className={`language-${section.code.lang}`}>{section.code.source}</code>
              </pre>
            )}
          </section>
        ))}

        <section className="space-y-4">
          <h2 className="heading-md">Links</h2>
          <ul className="space-y-2">
            {project.links.map((link) => {
              const internal = link.href.startsWith('/');
              return (
                <li key={link.href}>
                  {internal ? (
                    <Link href={link.href} className="text-accent underline hover:text-text">{link.label}</Link>
                  ) : (
                    <a href={absolute(link.href)} target="_blank" rel="noopener noreferrer" className="text-accent underline hover:text-text inline-flex items-center gap-1">
                      {link.label} <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <aside className="mt-16 pt-10 border-t border-border">
        <h2 className="heading-md mb-6">More of my work</h2>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {others.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`} className="card-surface block p-6 h-full group">
                <div><span className="section-label">{p.kicker}</span></div>
                <p className="heading-md mt-2 group-hover:text-accent transition-colors">{p.name}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-sm-body mt-8">
          Need something like this built? See my <Link href="/services" className="text-accent underline">services</Link> or{' '}
          <Link href="/contact" className="text-accent underline">send a project brief</Link>.
        </p>
      </aside>
    </article>
  );
}
