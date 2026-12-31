import { HUB_API_BASE } from '@/lib/sponsored';

export type Publication = {
  id: number;
  kind: string;
  title: string;
  authors: string;
  venue: string;
  volume: string;
  issue: string;
  pages: string;
  year: number | null;
  published_on: string | null;
  doi: string;
  url: string;
  pdf_url: string;
  abstract: string;
  cover_url?: string | null;
  cover_avif_url?: string | null;
  cover_width?: number | null;
  cover_height?: number | null;
  cover_alt?: string | null;
};

const DOI_RE = /^10\.\d{4,9}\/\S+$/;

function safeUrl(raw: string): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
}

export function publicationLink(p: Publication): string | null {
  if (p.doi && DOI_RE.test(p.doi)) return `https://doi.org/${p.doi}`;
  return safeUrl(p.url);
}

export function publicationPdf(p: Publication): string | null {
  return safeUrl(p.pdf_url);
}

export function publicationCitation(p: Publication): string {
  const parts: string[] = [];
  let volume = '';
  if (p.volume) volume += `Vol. ${p.volume}`;
  if (p.issue) volume += `${volume ? ' ' : ''}No. ${p.issue}`;
  if (volume) parts.push(volume);
  if (p.pages) parts.push(`pp. ${p.pages}`);
  if (p.year) parts.push(String(p.year));
  return parts.join(', ');
}

export async function getPublications(): Promise<Publication[]> {
  try {
    const res = await fetch(`${HUB_API_BASE}/api/public/publications`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const data = (await res.json()) as { publications?: Publication[] };
    return Array.isArray(data.publications) ? data.publications : [];
  } catch (error) {
    console.error('Error fetching publications:', error);
    return [];
  }
}
