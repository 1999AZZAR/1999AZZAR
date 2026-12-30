import type { Metadata } from 'next';

export const OG_IMAGE = {
  url: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: 'Azzar Budiyanto, IoT and full-stack engineer',
};

export function pageMeta(path: string, title: string, description: string): Metadata {
  const fullTitle = `${title} | Azzar Budiyanto`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: 'Azzar Budiyanto Portfolio',
      url: path,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      creator: '@siapa_hayosiapa',
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
