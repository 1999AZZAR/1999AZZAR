'use client';

import { useState, useMemo, useEffect, useRef, type ReactNode } from 'react';
import { useGitHubProjects, Project } from '@/hooks/useGitHubProjects';
import { useLanguage } from '@/context/LanguageContext';
import { motion } from 'framer-motion';
import { ArrowUpRight, Star, GitFork, Globe, Code2, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import Fuse from 'fuse.js';
import Link from 'next/link';
import { ProjectGridSkeleton } from '@/components/ui/skeletons';

type ViewType = 'web' | 'repos';

const PAGE_SIZE = 12;

export default function ProjectsClient({ initialProjects = [], featured }: { initialProjects?: Project[]; featured?: ReactNode }) {
  const { projects, loading, error } = useGitHubProjects(initialProjects);
  const { t, language } = useLanguage();
  const [currentView, setCurrentView] = useState<ViewType>('repos');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPage(1);
  }, [currentView, searchQuery]);

  const categoryFiltered = useMemo(() => {
    const filtered = projects.filter(project => {
      if (currentView === 'web') {
        return (project.homepage && project.homepage.trim() !== '') || 
               project.name.toLowerCase().includes('site') || 
               project.name.toLowerCase().includes('porto') ||
               project.name.toLowerCase().includes('wikipedia');
      }
      return !project.archived;
    });

    if (currentView === 'repos') {
      return [...filtered].sort((a, b) => {
        const popA = a.stargazers_count + a.forks_count;
        const popB = b.stargazers_count + b.forks_count;
        return popB - popA || new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      });
    }

    return filtered;
  }, [projects, currentView]);

  const fuse = useMemo(() => {
    return new Fuse(categoryFiltered, {
      keys: ['name', 'description', 'language', 'topics'],
      threshold: 0.3,
      distance: 100,
    });
  }, [categoryFiltered]);

  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return categoryFiltered;
    return fuse.search(searchQuery).map(result => result.item);
  }, [searchQuery, categoryFiltered, fuse]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedProjects = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProjects.slice(start, start + PAGE_SIZE);
  }, [filteredProjects, safePage]);

  const pageNumbers = useMemo(() => {
    const window = 1;
    const pages = new Set<number>([1, totalPages, safePage]);
    for (let i = safePage - window; i <= safePage + window; i++) {
      if (i > 1 && i < totalPages) pages.add(i);
    }
    return [...pages].sort((a, b) => a - b);
  }, [safePage, totalPages]);

  const goToPage = (next: number) => {
    setPage(Math.min(Math.max(1, next), totalPages));
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="page-container">
      <section className="section-spacing border-b border-border pb-16 md:pb-20">
        <div className="flex items-center gap-2.5 mb-6">
          <span className="section-label">{t('portoHeaderLabel' as any)}</span>
        </div>
        
        <h1 className="heading-xl mb-8" dangerouslySetInnerHTML={{ __html: t('portoHeadline' as any) }} />

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
          <div className="space-y-4 w-full max-w-lg">
            <p className="text-sm-body">
              {t('portoSubheadline' as any)}
            </p>
            <Link href="/arcade" className="mono-meta inline-flex items-center gap-2 hover:text-accent">{language === 'id' ? 'Jelajahi Engineering Arcade' : 'Explore Engineering Arcade'} <ArrowUpRight size={12}/></Link>
            
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text/50" size={16} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('portoSearchPlaceholder' as any)}
                className="input-field pl-10"
              />
            </div>
          </div>
          
          <div className="flex bg-paper-3 rounded-lg p-1 border border-border shrink-0">
            <button 
              onClick={() => setCurrentView('web')}
              className={`px-5 py-2.5 rounded-md text-[0.65rem] font-mono uppercase tracking-wider transition-all flex items-center gap-2 ${currentView === 'web' ? 'bg-text text-paper' : 'text-text hover:text-text-2'}`}
            >
              <Globe size={14} /> {t('portoLiveSites' as any)}
            </button>
            <button 
              onClick={() => setCurrentView('repos')}
              className={`px-5 py-2.5 rounded-md text-[0.65rem] font-mono uppercase tracking-wider transition-all flex items-center gap-2 ${currentView === 'repos' ? 'bg-text text-paper' : 'text-text hover:text-text-2'}`}
            >
              <Code2 size={14} /> {t('portoRepositories' as any)}
            </button>
          </div>
        </div>
      </section>

      {featured}

      {loading ? (
        <ProjectGridSkeleton count={6} />
      ) : error ? (
        <div className="card-surface p-10 text-center">
          <p className="text-sm-body text-accent">{error}</p>
        </div>
      ) : (
        <div ref={resultsRef} className="space-y-8 scroll-mt-24">
          <div className="flex justify-between items-end pb-2">
            <span className="mono-meta">
              {filteredProjects.length} {t('portoFound' as any)}
            </span>
            {totalPages > 1 && (
              <span className="mono-meta text-text/50">
                PAGE_{safePage}/{totalPages}
              </span>
            )}
          </div>

          <motion.div
            key={`${currentView}-${searchQuery}-${safePage}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {pagedProjects.map((project, index) => (
              <ProjectCard key={project.name} project={project} index={(safePage - 1) * PAGE_SIZE + index + 1} />
            ))}
          </motion.div>

          {totalPages > 1 && (
            <nav aria-label={t('ariaPaginationProjects' as any)} className="flex items-center justify-center gap-2 pt-4">
              <button
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage === 1}
                aria-label={t('ariaPrev' as any)}
                className="btn-ghost !py-2 !px-3 disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronLeft size={14} />
              </button>
              {pageNumbers.map((num, i) => (
                <span key={num} className="flex items-center gap-2">
                  {i > 0 && num - pageNumbers[i - 1] > 1 && (
                    <span className="mono-meta text-text/30">…</span>
                  )}
                  <button
                    onClick={() => goToPage(num)}
                    aria-label={`Page ${num}`}
                    aria-current={num === safePage ? 'page' : undefined}
                    className={`min-w-9 px-2 py-2 rounded-md text-[0.65rem] font-mono tracking-wider transition-all ${num === safePage ? 'bg-text text-paper' : 'text-text hover:text-text-2 hover:bg-paper-3'}`}
                  >
                    {num}
                  </button>
                </span>
              ))}
              <button
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage === totalPages}
                aria-label={t('ariaNext' as any)}
                className="btn-ghost !py-2 !px-3 disabled:opacity-30 disabled:pointer-events-none"
              >
                <ChevronRight size={14} />
              </button>
            </nav>
          )}

          {filteredProjects.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="card-surface p-16 text-center"
            >
              <p className="text-sm-body text-text/50 mb-4">{t('portoNoResults' as any)}</p>
              <button onClick={() => setSearchQuery('')} className="btn-ghost !py-2 !px-4">{t('portoClearFilters' as any)}</button>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}

interface ArtVaultSpecimen {
  code: 'GV' | 'FV' | 'LV' | 'CV';
  name: string;
  url: string;
}

function getProjectSpecimen(project: Project): ArtVaultSpecimen {
  const seed = encodeURIComponent(project.name);
  const text = `${project.name} ${project.description || ''} ${(project.topics || []).join(' ')}`.toLowerCase();

  const VAULTS: ArtVaultSpecimen[] = [
    {
      code: 'GV',
      name: 'Geometry Vault',
      url: `https://geometry-vault.glassgallery.my.id/?mode=embed&seed=${seed}&colors=${encodeURIComponent('#8B1A1A, #2A2520, #EFE9DC')}&w=16&h=9`,
    },
    {
      code: 'FV',
      name: 'Fish Vault',
      url: `https://fish-vault.glassgallery.my.id/?mode=embed&seed=${seed}&w=16&h=9`,
    },
    {
      code: 'LV',
      name: 'Landscape Vault',
      url: `https://landscape-vault.glassgallery.my.id/?mode=embed&seed=${seed}&w=16&h=9`,
    },
    {
      code: 'CV',
      name: 'Celestial Vault',
      url: `https://celestial-vault.glassgallery.my.id/?mode=embed&seed=${seed}&w=16&h=9`,
    },
  ];

  if (/(?:fish|marine|ichthyo|ocean|sea|aqua|water|biology|specimen|creature|whale|shark)/.test(text)) {
    return VAULTS[1];
  }
  if (/(?:landscape|terrain|mountain|nature|topo|earth|ground|forest|field|valley|river|sumi)/.test(text)) {
    return VAULTS[2];
  }
  if (/(?:celest|space|star|astro|orbit|cosmic|galaxy|sky|solar|lunar|satellite|planet|universe)/.test(text)) {
    return VAULTS[3];
  }
  if (/(?:geometr|poly|math|mesh|matrix|shape|vector|cad|canvas|3d|dimension|curve)/.test(text)) {
    return VAULTS[0];
  }

  let hash = 0;
  for (let i = 0; i < project.name.length; i++) {
    hash = ((hash << 5) - hash) + project.name.charCodeAt(i);
    hash |= 0;
  }
  return VAULTS[Math.abs(hash) % VAULTS.length];
}

function SpecimenFrame({ url }: { url: string }) {
  const holder = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = holder.current;
    if (!el || show) return;
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const mount = () => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(() => setShow(true), { timeout: 2000 });
      else timer = setTimeout(() => setShow(true), 300);
    };
    if (!('IntersectionObserver' in window)) {
      mount();
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        mount();
      }
    }, { rootMargin: '150px 0px' });
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
      const w = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleId !== undefined && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
    };
  }, [show]);

  return (
    <div ref={holder} className="absolute inset-0">
      {show && (
        <iframe
          src={url}
          title=""
          loading="lazy"
          tabIndex={-1}
          className="absolute inset-0 w-full h-full pointer-events-none scale-[1.02] grayscale-[15%] transition-transform duration-500 group-hover:scale-[1.05]"
        />
      )}
    </div>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const projectUrl = project.homepage || project.html_url || '#';
  const specimen = getProjectSpecimen(project);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="card-surface overflow-hidden flex flex-col group"
    >
      <div className="relative aspect-video overflow-hidden border-b border-border bg-paper-3" aria-hidden="true">
        <SpecimenFrame url={specimen.url} />
        <div className="absolute inset-0 bg-gradient-to-t from-paper-3/25 to-transparent pointer-events-none" />
        <span className="absolute top-4 left-4 stamp bg-paper-3/90" title={`${specimen.name} Specimen`}>
          {specimen.code}_{index.toString().padStart(3, '0')}
        </span>
      </div>

      <div className="p-7 flex flex-col justify-between flex-1 min-h-[260px]">
        <div className="space-y-5">
          <div className="flex justify-between items-start">
            <span className="mono-meta text-accent">#{index.toString().padStart(2, '0')}</span>
            <a href={projectUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.name} in a new tab`} className="min-w-11 min-h-11 -m-3 flex items-center justify-center">
              <ArrowUpRight size={18} className="text-text/30 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" strokeWidth={1.5} />
            </a>
          </div>

          <h3 className="heading-md group-hover:text-accent transition-colors">
            <a href={projectUrl} target="_blank" rel="noopener noreferrer">{project.name.replace(/-/g, ' ')}</a>
          </h3>

          <p className="text-sm-body text-text/60 line-clamp-3">
            {project.description || 'No description available.'}
          </p>
        </div>

        <div className="mt-8 pt-5 border-t border-border flex flex-wrap gap-4 items-center">
          {project.language && (
            <span className="tag">{project.language}</span>
          )}
          <div className="flex gap-4 ml-auto">
            <span className="mono-meta text-[0.55rem] flex items-center gap-1.5">
              <Star size={12} className="text-accent" /> {project.stargazers_count}
            </span>
            <span className="mono-meta text-[0.55rem] flex items-center gap-1.5">
              <GitFork size={12} /> {project.forks_count}
            </span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
