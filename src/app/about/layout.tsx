import { pageMeta } from '@/lib/page-meta';

export const metadata = pageMeta('/about', 'About', 'Azzar Budiyanto is an IoT and full-stack engineer from Indonesia: embedded systems, Arduino and ESP32, Python, and web apps. Background, skills, and CV.');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
