export const HUB_API_BASE = (process.env.HUB_API_BASE || 'https://hub.glassgallery.my.id').replace(/\/+$/, '');

export type LinkRel = 'sponsored' | 'nofollow' | 'dofollow';

export type SponsoredSummary = {
  slug: string;
  title: string;
  excerpt: string;
  author_name: string;
  kind: string;
  link_rel?: LinkRel;
  cover_url?: string | null;
  cover_avif_url?: string | null;
  cover_width?: number | null;
  cover_height?: number | null;
  cover_alt?: string | null;
  published_at: string | null;
  updated_at: string;
};

export type SponsoredPost = SponsoredSummary & {
  body: string;
  link_rel: LinkRel;
  preview?: boolean;
};

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;
const REVALIDATE_SECONDS = 300;

export function isValidSlug(slug: string): boolean {
  return slug.length <= 80 && SLUG_RE.test(slug);
}

export function isValidPreviewToken(token: unknown): token is string {
  return typeof token === 'string' && TOKEN_RE.test(token);
}

export async function getSponsoredPosts(): Promise<SponsoredSummary[]> {
  try {
    const res = await fetch(`${HUB_API_BASE}/api/public/sponsored`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { posts?: SponsoredSummary[] };
    return Array.isArray(data.posts) ? data.posts : [];
  } catch (error) {
    console.error('Error fetching sponsored posts:', error);
    return [];
  }
}

export async function getSponsoredPost(slug: string, previewToken?: string): Promise<SponsoredPost | null> {
  if (!isValidSlug(slug)) return null;
  const preview = isValidPreviewToken(previewToken) ? previewToken : undefined;
  const url = `${HUB_API_BASE}/api/public/sponsored/${slug}${preview ? `?preview=${encodeURIComponent(preview)}` : ''}`;
  try {
    const res = await fetch(url, preview ? { cache: 'no-store' } : { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return null;
    const data = (await res.json()) as { post?: SponsoredPost };
    return data.post ?? null;
  } catch (error) {
    console.error('Error fetching sponsored post:', error);
    return null;
  }
}

export function isSponsored(post: Pick<SponsoredSummary, 'link_rel'>): boolean {
  return (post.link_rel ?? 'sponsored') === 'sponsored';
}

export function postLabel(post: Pick<SponsoredSummary, 'link_rel'>): string {
  return isSponsored(post) ? 'Sponsored' : 'Guest post';
}

const OWN_HOSTS = ['glassgallery.my.id', 'braincore.id'];

export function isOwnHost(href: string): boolean {
  try {
    const host = new URL(href).hostname.toLowerCase();
    return OWN_HOSTS.some((own) => host === own || host.endsWith(`.${own}`));
  } catch {
    return false;
  }
}

export function relFor(linkRel: LinkRel, href?: string): string {
  if (linkRel === 'dofollow' || (href && isOwnHost(href))) return 'noopener noreferrer';
  return `${linkRel === 'nofollow' ? 'nofollow' : 'sponsored'} noopener noreferrer`;
}

const ID_WORDS = /\b(yang|dan|dengan|untuk|tidak|adalah|ini|dari|bisa|akan|jika|supaya)\b/gi;
const EN_WORDS = /\b(the|and|with|for|not|is|this|from|can|will|if|that)\b/gi;

export function guessLang(text: string): 'id' | 'en' {
  const id = text.match(ID_WORDS)?.length ?? 0;
  const en = text.match(EN_WORDS)?.length ?? 0;
  return id > en * 1.5 && id >= 10 ? 'id' : 'en';
}

export type Inline =
  | { type: 'text'; value: string }
  | { type: 'strong'; value: Inline[] }
  | { type: 'code'; value: string }
  | { type: 'link'; text: string; href: string };

export type Block =
  | { type: 'heading'; level: 2 | 3; content: Inline[] }
  | { type: 'list'; ordered: boolean; start: number; items: Inline[][] }
  | { type: 'code'; lang: string; code: string }
  | { type: 'paragraph'; content: Inline[] };

const INLINE_RE = /`([^`\n]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

function safeHref(raw: string): string | null {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
}

export function parseInline(text: string, depth = 0): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_RE)) {
    const index = match.index ?? 0;
    if (index > last) out.push({ type: 'text', value: text.slice(last, index) });
    if (match[1] !== undefined) {
      out.push({ type: 'code', value: match[1] });
    } else if (match[2] !== undefined) {
      out.push({ type: 'strong', value: depth < 2 ? parseInline(match[2], depth + 1) : [{ type: 'text', value: match[2] }] });
    } else {
      const href = safeHref(match[4]);
      out.push(href ? { type: 'link', text: match[3], href } : { type: 'text', value: match[3] });
    }
    last = index + match[0].length;
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
  return out;
}

export function parseBody(body: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; start: number; items: string[] } | null = null;
  let fence: { lang: string; lines: string[]; marker: string } | null = null;

  const flush = () => {
    if (paragraph.length) {
      blocks.push({ type: 'paragraph', content: parseInline(paragraph.join(' ')) });
      paragraph = [];
    }
    if (list) {
      blocks.push({ type: 'list', ordered: list.ordered, start: list.start, items: list.items.map((t) => parseInline(t)) });
      list = null;
    }
  };

  for (const rawLine of body.replace(/\r\n?/g, '\n').split('\n')) {
    if (fence) {
      if (rawLine.trim() === fence.marker) {
        blocks.push({ type: 'code', lang: fence.lang, code: fence.lines.join('\n') });
        fence = null;
      } else {
        fence.lines.push(rawLine);
      }
      continue;
    }
    const line = rawLine.trim();
    const open = /^(`{3,}|~{3,})\s*([A-Za-z0-9_+-]*)\s*$/.exec(line);
    if (open) {
      flush();
      fence = { marker: open[1], lang: open[2].toLowerCase(), lines: [] };
      continue;
    }
    if (!line) {
      flush();
      continue;
    }
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    if (heading) {
      flush();
      blocks.push({
        type: 'heading',
        level: heading[1].length === 2 ? 2 : 3,
        content: parseInline(heading[2]),
      });
      continue;
    }
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    const numbered = /^(\d{1,4})[.)]\s+(.+)$/.exec(line);
    if (bullet || numbered) {
      const ordered = Boolean(numbered);
      if (paragraph.length || (list && list.ordered !== ordered)) flush();
      if (!list) list = { ordered, start: numbered ? Number(numbered[1]) : 1, items: [] };
      list.items.push(numbered ? numbered[2] : bullet![1]);
      continue;
    }
    if (list) flush();
    paragraph.push(line);
  }
  if (fence) blocks.push({ type: 'code', lang: fence.lang, code: fence.lines.join('\n') });
  flush();
  return blocks;
}

export function readingMinutes(body: string): number {
  const words = body.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
