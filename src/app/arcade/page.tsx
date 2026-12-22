import type { Metadata } from 'next';
import EngineeringLab from '@/components/ui/engineering-lab';

export const metadata: Metadata = {
  title: 'Engineering Arcade',
  description: 'Explore practical engineering through network routing, a binary signal decoder and an interactive quiz.',
  alternates: {canonical:'/arcade'},
};

export default function ArcadePage() {
  return <div className="page-container arcade-page section-spacing"><EngineeringLab/></div>;
}
