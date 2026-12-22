import type { Metadata } from 'next';
import EngineeringArcade from '@/components/ui/engineering-arcade';

export const metadata: Metadata = {
  title: 'Engineering Arcade',
  description: 'Explore four engineering projects through a small network-routing puzzle.',
  alternates: {canonical:'/arcade'},
};

export default function ArcadePage() {
  return <div className="page-container section-spacing"><EngineeringArcade/></div>;
}
