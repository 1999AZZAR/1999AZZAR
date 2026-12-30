export const HUB_API_BASE = (process.env.HUB_API_BASE || 'https://hub.glassgallery.my.id').replace(/\/+$/, '');

export type LinkRel = 'sponsored' | 'nofollow' | 'dofollow';

export type SponsoredSummary = {
  slug: string;
  title: string;
  excerpt: string;
  author_name: string;
  kind: string;
  published_at: string | null;
  updated_at: string;
};

export type SponsoredPost = SponsoredSummary & {
  body: string;
  link_rel: LinkRel;
};

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REVALIDATE_SECONDS = 300;

export function isValidSlug(slug: string): boolean {
  return slug.length <= 80 && SLUG_RE.test(slug);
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

export async function getSponsoredPost(slug: string): Promise<SponsoredPost | null> {
  if (!isValidSlug(slug)) return null;
  try {
    const res = await fetch(`${HUB_API_BASE}/api/public/sponsored/${slug}`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { post?: SponsoredPost };
    return data.post ?? null;
  } catch (error) {
    console.error('Error fetching sponsored post:', error);
    return null;
  }
}

export function relFor(linkRel: LinkRel): string {
  if (linkRel === 'dofollow') return 'noopener noreferrer';
  return `${linkRel === 'nofollow' ? 'nofollow' : 'sponsored'} noopener noreferrer`;
}

export type Inline =
  | { type: 'text'; value: string }
  | { type: 'strong'; value: string }
  | { type: 'link'; text: string; href: string };

export type Block =
  | { type: 'heading'; level: 2 | 3; content: Inline[] }
  | { type: 'list'; items: Inline[][] }
  | { type: 'paragraph'; content: Inline[] };

const INLINE_RE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

function safeHref(raw: string): string | null {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
}

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_RE)) {
    const index = match.index ?? 0;
    if (index > last) out.push({ type: 'text', value: text.slice(last, index) });
    if (match[1] !== undefined) {
      out.push({ type: 'strong', value: match[1] });
    } else {
      const href = safeHref(match[3]);
      out.push(href ? { type: 'link', text: match[2], href } : { type: 'text', value: match[2] });
    }
    last = index + match[0].length;
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) });
  return out;
}

export function parseBody(body: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flush = () => {
    if (paragraph.length) {
      blocks.push({ type: 'paragraph', content: parseInline(paragraph.join(' ')) });
      paragraph = [];
    }
    if (list.length) {
      blocks.push({ type: 'list', items: list.map(parseInline) });
      list = [];
    }
  };

  for (const rawLine of body.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim();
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
    const item = /^[-*]\s+(.+)$/.exec(line);
    if (item) {
      if (paragraph.length) flush();
      list.push(item[1]);
      continue;
    }
    if (list.length) flush();
    paragraph.push(line);
  }
  flush();
  return blocks;
}
