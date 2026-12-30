import { pageMeta } from '@/lib/page-meta';

export const metadata = pageMeta('/book', 'Book a Call', 'Pick a time for a video call with Azzar Budiyanto about your IoT, web or automation project. Confirmation arrives by email.');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
