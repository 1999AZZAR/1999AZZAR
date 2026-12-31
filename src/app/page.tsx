import type { Metadata } from 'next';
import HomeClient from '@/components/pages/home-client';
import { OG_IMAGE } from '@/lib/page-meta';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    locale: 'en_US',
    siteName: 'Azzar Budiyanto Portfolio',
    url: '/',
    title: 'Azzar Budiyanto | IoT & Full-Stack Engineer',
    description: 'IoT engineer & full-stack developer. Embedded systems, Arduino, Python, web technologies. Available for freelance projects.',
    images: [OG_IMAGE],
  },
};

const homeJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': 'https://glassgallery.my.id/#webpage',
  url: 'https://glassgallery.my.id/',
  name: 'Azzar Budiyanto | IoT & Full-Stack Engineer',
  isPartOf: { '@id': 'https://glassgallery.my.id/#website' },
  about: { '@id': 'https://glassgallery.my.id/#person' },
});

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: homeJsonLd }} />
      <HomeClient />
    </>
  );
}
