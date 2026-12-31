import { pageMeta } from '@/lib/page-meta';

export const metadata = pageMeta('/about', 'About', 'Azzar Budiyanto is an IoT and full-stack engineer in Jakarta: ESP32 and Arduino firmware, web apps, the HeLa MCP runtime, and published IoT research.');

const aboutJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': 'https://glassgallery.my.id/about',
  url: 'https://glassgallery.my.id/about',
  name: 'About Azzar Budiyanto',
  isPartOf: { '@id': 'https://glassgallery.my.id/#website' },
  mainEntity: { '@id': 'https://glassgallery.my.id/#person' },
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: aboutJsonLd }} />
      {children}
    </>
  );
}
