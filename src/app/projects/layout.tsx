import { pageMeta } from '@/lib/page-meta';

export const metadata = pageMeta('/projects', 'Projects & Open-Source Work', 'Live sites and open-source repositories by Azzar Budiyanto across IoT, embedded systems, web apps, automation and AI tooling.');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
