import type { Metadata } from 'next';
import { pageMeta } from '@/lib/page-meta';
import EngineeringLab from '@/components/ui/engineering-lab';

export const metadata: Metadata = pageMeta('/arcade', 'Engineering Arcade', 'Play six free browser games: Snake, Brick Breaker, Pong, network routing, Space Shooter and an engineering quiz. Keyboard and touch, no account.');

export default function ArcadePage() {
  return <div className="page-container arcade-page section-spacing"><EngineeringLab/></div>;
}
