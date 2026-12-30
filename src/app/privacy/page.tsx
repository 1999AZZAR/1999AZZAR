import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How glassgallery.my.id handles personal data: the call booking form, the Ask Mema chat assistant, and site analytics. What is collected, where it goes, how long it is kept, and how to have it removed.',
  alternates: { canonical: 'https://glassgallery.my.id/privacy' },
};

const UPDATED = '30 December 2026';

export default function PrivacyPage() {
  return (
    <div className="page-container section-spacing">
      <article className="max-w-3xl space-y-8">
        <header className="space-y-4">
          <span className="section-label">Legal</span>
          <h1 className="heading-lg">Privacy Policy</h1>
          <p className="mono-meta">Last updated {UPDATED}</p>
        </header>

        <section className="space-y-3">
          <h2 className="heading-md">Who is responsible</h2>
          <p className="text-body">
            This site, <strong>glassgallery.my.id</strong>, is operated by Azzar Budiyanto, based in
            Indonesia. For anything related to this policy or your data, write to{' '}
            <a className="text-accent" href="mailto:azzar@glassgallery.my.id">
              azzar@glassgallery.my.id
            </a>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">What I collect</h2>
          <p className="text-body">
            Personal data reaches this site in three ways: the <strong>call booking form</strong>, the{' '}
            <strong>Ask Mema chat assistant</strong>, and anonymous <strong>site analytics</strong>.
            The booking form collects:
          </p>
          <ul className="text-body list-disc pl-5 space-y-2">
            <li>your name;</li>
            <li>your email address;</li>
            <li>your Telegram username, if you choose to provide it;</li>
            <li>the topic you describe, and the time slot you selected;</li>
            <li>a one-way hash of your IP address, used solely to rate-limit abuse.</li>
          </ul>
          <p className="text-body">
            Your browser stores your booking identifier in local storage so the confirmation page can
            find your request again; you can clear it at any time. No advertising scripts are loaded.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Ask Mema chat assistant</h2>
          <p className="text-body">
            The chat button on every page opens Ask Mema, an AI assistant, not a person. Its answers
            can be wrong, so please confirm prices and commitments with me by email. When you use it:
          </p>
          <ul className="text-body list-disc pl-5 space-y-2">
            <li>
              your browser stores a random visitor ID and your recent chat history in local storage, so
              the assistant can pick up where you left off;
            </li>
            <li>
              each message, the recent history, and the visitor ID are sent to the assistant&apos;s
              server, a Cloudflare Worker, and answered by open-weight language models running on
              Cloudflare Workers AI;
            </li>
            <li>
              factual questions (such as &ldquo;what is&hellip;&rdquo; or &ldquo;how to&hellip;&rdquo;) and
              questions about current events are also sent as search queries to Exa, a web search
              provider, to ground the answer;
            </li>
            <li>
              the server keeps a short profile tied to the visitor ID (a name you give, your language,
              the topics you asked about, and a message count) for 90 days, cached answers for up to 24
              hours, and per-IP request counters for up to 24 hours to limit abuse.
            </li>
          </ul>
          <p className="text-body">
            Please do not share passwords, payment details, or other sensitive information in the chat.
            The clear button in the chat removes the history from your browser; to have the server
            profile deleted, email me and include the time of your chat.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Site analytics</h2>
          <p className="text-body">
            This site is served through Cloudflare, which may add its Web Analytics script. It counts
            page views and measures loading performance without cookies and without building a profile
            of you. No other analytics or tracking scripts are loaded.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Why I use it</h2>
          <p className="text-body">
            To schedule, confirm, reschedule, or cancel a call you asked for, and to reply to you
            about it. Nothing else. Your data is not sold, rented, or used for marketing.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Where it goes</h2>
          <p className="text-body">
            Bookings are stored in a Cloudflare D1 database operated by Cloudflare, Inc. Delivering
            a confirmed call involves the following processors:
          </p>
          <ul className="text-body list-disc pl-5 space-y-2">
            <li>
              <strong>Google Calendar / Google Meet</strong> — a calendar event is created and an
              invitation is emailed to you. Google receives your name, email address, and the call
              topic.
            </li>
            <li>
              <strong>Resend</strong> — sends the confirmation email from
              <code className="mx-1">mema@glassgallery.my.id</code>.
            </li>
            <li>
              <strong>Telegram</strong> — if you supply a username, it is included in the internal
              notification that reaches me. Messages to you are only sent if you contact that bot
              yourself.
            </li>
            <li>
              <strong>Netlify</strong> — hosts this website.
            </li>
            <li>
              <strong>Cloudflare</strong> — sits in front of the site, runs the chat assistant and its
              language models, and provides the analytics described above.
            </li>
            <li>
              <strong>Exa</strong> — receives factual chat questions as web search queries.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Google user data</h2>
          <p className="text-body">
            A separate, private integration lets me read my own Google Calendar, Gmail, and Drive
            through Google APIs, strictly to run my own scheduling and correspondence. That access
            is granted by me, for my account, and is never used to access data belonging to visitors
            of this site. This site does not ask you to sign in with Google, and it never receives
            your Google data.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">How long it is kept</h2>
          <p className="text-body">
            Booking records are kept while the call is upcoming and for up to 12 months afterwards
            for accounting and reference. Unconfirmed requests expire automatically after 12 hours.
            You can ask for earlier deletion at any time.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Your choices</h2>
          <p className="text-body">
            Write to{' '}
            <a className="text-accent" href="mailto:azzar@glassgallery.my.id">
              azzar@glassgallery.my.id
            </a>{' '}
            to request a copy of your booking data, correction of it, or its deletion. Deletion
            removes the booking record and cancels the calendar event. Requests are handled within
            30 days.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Security</h2>
          <p className="text-body">
            Traffic is served over HTTPS. Access to the booking database is limited to a private API
            protected by a bearer token, and administrative actions are signed with an expiry. No
            system is perfect; if you believe data has been exposed, contact me immediately.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Changes</h2>
          <p className="text-body">
            Material changes to this policy will be published on this page with a new date. See also
            the{' '}
            <Link className="text-accent" href="/terms">
              Terms of Service
            </Link>
            .
          </p>
        </section>
      </article>
    </div>
  );
}
