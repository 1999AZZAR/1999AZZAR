import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FEATURED_PROJECTS } from '@/lib/featured-projects';

export default function FeaturedProjects({ heading = 'Featured work', className = '' }: { heading?: string; className?: string }) {
  return (
    <section aria-labelledby="featured-work" className={className}>
      <h2 id="featured-work" className="heading-md mb-6">{heading}</h2>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {FEATURED_PROJECTS.map((p) => (
          <li key={p.slug}>
            <Link href={`/projects/${p.slug}`} className="card-surface block p-7 h-full space-y-3 group">
              <div><span className="section-label">{p.kicker}</span></div>
              <p className="heading-md group-hover:text-accent transition-colors flex items-center gap-2">
                {p.name} <ArrowUpRight size={14} aria-hidden="true" />
              </p>
              <p className="text-sm-body">{p.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
