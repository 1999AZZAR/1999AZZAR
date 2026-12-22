import type { Metadata } from 'next';
import EngineeringLab from '@/components/ui/engineering-lab';

export const metadata: Metadata = {
  title: 'Engineering Arcade',
  description: 'Play six free browser games: Snake, Brick Breaker, Pong, network routing, binary signal decoding and an engineering quiz. Keyboard and touch, no account.',
  alternates: {canonical:'/arcade'},
};

export default function ArcadePage() {
  return <div className="page-container arcade-page section-spacing"><EngineeringLab/></div>;
}
