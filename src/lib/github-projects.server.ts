import { GITHUB_OWNERS, filterAndSortRepos, mergeProjects, parseLiveSiteFile, type Project } from '@/lib/projects-data';

const SITE_URL = 'https://glassgallery.my.id';
const REVALIDATE_SECONDS = 3600;

async function fetchOwnerRepos(owner: string): Promise<any[]> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&sort=updated`, {
      headers,
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function fetchLiveSites(): Promise<Project[]> {
  try {
    const res = await fetch(`${SITE_URL}/live_site.txt`, { next: { revalidate: REVALIDATE_SECONDS } });
    return res.ok ? parseLiveSiteFile(await res.text()) : [];
  } catch {
    return [];
  }
}

export async function getProjects(): Promise<Project[]> {
  const [batches, liveSites] = await Promise.all([Promise.all(GITHUB_OWNERS.map(fetchOwnerRepos)), fetchLiveSites()]);
  const repos = filterAndSortRepos(batches.flat());
  if (repos.length === 0) return [];
  return mergeProjects(liveSites, repos);
}
