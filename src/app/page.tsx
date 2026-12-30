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

export default function HomePage() {
  return <HomeClient />;
}
