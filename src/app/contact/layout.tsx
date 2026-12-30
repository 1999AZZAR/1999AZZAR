import { pageMeta } from '@/lib/page-meta';

export const metadata = pageMeta('/contact', 'Contact & Project Estimate', 'Send a project brief, estimate the cost in four currencies, or reach Azzar Budiyanto by email, Telegram or LinkedIn.');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
