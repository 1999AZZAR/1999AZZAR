export interface Project {
  name: string;
  description: string;
  homepage: string | null;
  html_url: string;
  updated_at: string;
  stargazers_count: number;
  forks_count: number;
  language: string;
  topics: string[];
  archived: boolean;
  owner?: {
    login: string;
    avatar_url?: string;
    html_url?: string;
  };
}

export function parseLiveSiteFile(text: string): Project[] {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.includes('|'))
    .map(line => {
      const [urlPart, metaPart] = line.split('|').map(s => s.trim());
      const name = metaPart?.split(' - ')[0]?.trim() || urlPart;
      const description = metaPart?.split(' - ').slice(1).join(' - ').trim() || '';
      return {
        name,
        description,
        homepage: urlPart,
        html_url: urlPart,
        updated_at: new Date().toISOString(),
        stargazers_count: 0,
        forks_count: 0,
        language: 'Web',
        topics: [],
        archived: false,
      };
    });
}

export const GITHUB_OWNERS = ['1999AZZAR', 'lily-osp', 'Hela-Ecosystem'];

export function filterAndSortRepos(repos: any[]): Project[] {
  return repos
    .filter((repo) => repo && !repo.archived && !repo.fork && repo.name !== '.github')
    .sort((a, b) => {
      const popA = a.stargazers_count + a.forks_count;
      const popB = b.stargazers_count + b.forks_count;
      return popB - popA || new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    })
    .map((repo) => ({
      name: repo.name,
      description: repo.description ?? '',
      homepage: repo.homepage ?? null,
      html_url: repo.html_url,
      updated_at: repo.updated_at,
      stargazers_count: repo.stargazers_count ?? 0,
      forks_count: repo.forks_count ?? 0,
      language: repo.language ?? '',
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      archived: !!repo.archived,
      owner: repo.owner ? { login: repo.owner.login, avatar_url: repo.owner.avatar_url, html_url: repo.owner.html_url } : undefined,
    }));
}

export function mergeProjects(liveSites: Project[], repos: Project[]): Project[] {
  const seen = new Set<string>();
  const merged: Project[] = [];
  for (const p of [...liveSites, ...repos]) {
    const raw = p.homepage || '';
    const key = raw.replace(/\/+$/, '').replace(/^https?:\/\//, '').toLowerCase();
    if (key && !seen.has(key)) {
      seen.add(key);
      merged.push(p);
    } else if (!key && !seen.has(p.name.toLowerCase())) {
      seen.add(p.name.toLowerCase());
      merged.push(p);
    }
  }
  return merged;
}
