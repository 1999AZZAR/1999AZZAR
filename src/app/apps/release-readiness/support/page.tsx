import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Release Readiness Panel for Jira: Support — Azzar Budiyanto',
  description:
    'How to install, set up and troubleshoot the Release Readiness Panel for Jira, and how to get help.',
  alternates: { canonical: 'https://glassgallery.my.id/apps/release-readiness/support' },
};

export default function ReleaseReadinessSupportPage() {
  return (
    <main className="page-container section-spacing">
      <article className="max-w-3xl space-y-8">
        <header className="space-y-4">
          <span className="section-label">Release Readiness Panel for Jira</span>
          <h1 className="heading-lg">Support</h1>
          <p className="text-body">
            Release Readiness Panel shows, on a Jira release issue, whether its prerequisites are
            done and whether verification and rollback evidence exists. It is read-only and does
            not approve releases.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="heading-md">Install</h2>
          <ol className="text-body list-decimal pl-5 space-y-2">
            <li>As a Jira Cloud site administrator, open the installation link and choose your site.</li>
            <li>Approve the read access the app asks for (read Jira work).</li>
          </ol>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Set up a release issue</h2>
          <ol className="text-body list-decimal pl-5 space-y-2">
            <li>
              Link each prerequisite with Jira&apos;s <strong>Blocks</strong> link, so the release
              issue shows &ldquo;is blocked by&rdquo; it.
            </li>
            <li>
              Create one issue for verification evidence (for example, staging smoke tests) and
              label it <code>release-verification</code>.
            </li>
            <li>
              Create a separate issue for rollback evidence (for example, a rollback rehearsal) and
              label it <code>release-rollback</code>.
            </li>
            <li>
              Link both evidence issues to the release with &ldquo;relates to&rdquo;. They count
              once they are in Jira&apos;s Done status category.
            </li>
          </ol>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Use it</h2>
          <p className="text-body">
            Open the release issue, choose <strong>Release Readiness</strong> from the issue&apos;s
            Apps menu, and press <strong>Refresh</strong> after you change linked issues.
          </p>
          <ul className="text-body list-disc pl-5 space-y-2">
            <li><strong>Blocked:</strong> at least one prerequisite is still open.</li>
            <li>
              <strong>Needs review:</strong> evidence is missing, both kinds sit on one issue, or a
              linked issue could not be read.
            </li>
            <li>
              <strong>Ready for review:</strong> prerequisites are done and both kinds of evidence
              are complete. This covers only links Jira shows you, so it is not proof the release
              is safe.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Troubleshooting</h2>
          <ul className="text-body list-disc pl-5 space-y-2">
            <li>
              &ldquo;You do not have permission to read this Jira issue&rdquo;: your Jira
              permissions block the issue. Ask your Jira admin.
            </li>
            <li>
              &ldquo;Authorize the app to read Jira, then refresh&rdquo;: approve the app&apos;s
              access, then press Refresh.
            </li>
            <li>&ldquo;Jira is busy&rdquo;: wait a moment and press Refresh.</li>
            <li>
              Linked issues missing: only direct Blocks and Relates links count, and the panel
              checks the first 12.
            </li>
            <li>
              Panel not in the Apps menu: check that the app is installed on this site and that you
              can view the issue.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Contact</h2>
          <p className="text-body">
            Use the{' '}
            <Link className="text-accent" href="/contact">
              contact page
            </Link>
            . Include your Jira site name, what you did and the message you saw. Please don&apos;t
            send passwords, API tokens or confidential Jira content. The{' '}
            <Link className="text-accent" href="/apps/release-readiness/privacy">
              privacy policy
            </Link>{' '}
            explains what the app reads.
          </p>
        </section>
      </article>
    </main>
  );
}
