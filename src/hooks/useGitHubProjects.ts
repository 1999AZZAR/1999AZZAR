'use client';

import { useState, useEffect } from 'react';
import { GITHUB_OWNERS, filterAndSortRepos, mergeProjects, parseLiveSiteFile, type Project } from '@/lib/projects-data';

export type { Project };

export function useGitHubProjects(initialProjects: Project[] = []) {
  const hasInitial = initialProjects.length > 0;
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [loading, setLoading] = useState(!hasInitial);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hasInitial) return;
    let cancelled = false;
    async function fetchData() {
      const [repoBatches, liveSiteProjects] = await Promise.all([
        Promise.all(
          GITHUB_OWNERS.map(async (username) => {
            try {
              const response = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`);
              if (response.ok) return (await response.json()) as any[];
            } catch {
              // Ignore per-user fetch failures
            }
            return [];
          })
        ),
        (async (): Promise<Project[]> => {
          try {
            const res = await fetch('/live_site.txt');
            if (res.ok) return parseLiveSiteFile(await res.text());
          } catch {}
          return [];
        })(),
      ]);
      if (cancelled) return;
      const repos = filterAndSortRepos(repoBatches.flat());
      if (repos.length === 0) setError('GitHub API unavailable');
      setProjects(mergeProjects(liveSiteProjects, repos));
      setLoading(false);
    }
    fetchData();
    return () => {
      cancelled = true;
    };
  }, [hasInitial]);

  return { projects, loading, error };
}
