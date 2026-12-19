import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Release Readiness Panel for Jira: Privacy Policy — Azzar Budiyanto',
  description:
    'What the Release Readiness Panel for Jira reads, what it does with it, and what it never stores or sends.',
  alternates: { canonical: 'https://glassgallery.my.id/apps/release-readiness/privacy' },
};

const UPDATED = '19 December 2026';

export default function ReleaseReadinessPrivacyPage() {
  return (
    <main className="page-container section-spacing">
      <article className="max-w-3xl space-y-8">
        <header className="space-y-4">
          <span className="section-label">Release Readiness Panel for Jira</span>
          <h1 className="heading-lg">Privacy Policy</h1>
          <p className="mono-meta">Last updated {UPDATED}</p>
          <p className="text-body">
            This policy covers the Release Readiness Panel, an Atlassian Forge app for Jira
            developed by Azzar Budiyanto.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="heading-md">What the app reads</h2>
          <p className="text-body">
            When you open the Release Readiness panel on a Jira issue, the app reads that
            issue&apos;s key, summary and issue links. For up to 12 directly linked issues (Blocks
            and Relates links), it reads each one&apos;s key, summary, status and labels.
          </p>
          <p className="text-body">
            The app reads Jira through Atlassian Forge with the <code>read:jira-work</code>{' '}
            permission, acting as the person viewing the panel. It can only see issues that person
            is already allowed to see.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">What it does with that data</h2>
          <p className="text-body">
            It shows open blockers, verification and rollback evidence, and a text brief inside the
            panel. It never changes Jira data and does not approve or deploy releases.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">What it does not do</h2>
          <ul className="text-body list-disc pl-5 space-y-2">
            <li>It does not store Jira data in any database of its own.</li>
            <li>It does not send Jira data to the developer or to any third-party service.</li>
            <li>It has no analytics, tracking, advertising or AI model.</li>
          </ul>
          <p className="text-body">
            The app runs on Atlassian Forge. Atlassian hosts it and handles platform processing
            under Atlassian&apos;s own privacy policy.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Briefs you copy</h2>
          <p className="text-body">
            If you copy the brief into another tool, that tool&apos;s terms and your
            organisation&apos;s rules apply to the copy.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Keeping and deleting data</h2>
          <p className="text-body">
            The app keeps no Jira data, so there is nothing for it to delete. Uninstalling the app
            from your Jira site removes it.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Changes</h2>
          <p className="text-body">
            If this policy changes, the new version is posted on this page with a new date.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Contact</h2>
          <p className="text-body">
            For privacy questions, use the{' '}
            <Link className="text-accent" href="/contact">
              contact page
            </Link>
            . Please don&apos;t send passwords, API tokens or confidential Jira content. For help
            using the app, see the{' '}
            <Link className="text-accent" href="/apps/release-readiness/support">
              support page
            </Link>
            .
          </p>
        </section>
      </article>
    </main>
  );
}
