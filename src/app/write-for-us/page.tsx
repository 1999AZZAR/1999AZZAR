import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Write for us — Guest posts and link insertions',
  description:
    'Rates, payment terms, link policy and content guidelines for guest posts and link insertions on glassgallery.my.id.',
  alternates: { canonical: 'https://glassgallery.my.id/write-for-us' },
};

const CONTACT_EMAIL = 'azzar@glassgallery.my.id';
const MAILTO = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Guest post enquiry: glassgallery.my.id')}`;

const RATES = [
  {
    name: 'Guest post',
    price: 'USD 100',
    detail: 'One article of 800 to 1,500 words that you supply, with up to two links, one of them to your client.',
  },
  {
    name: 'Link insertion',
    price: 'USD 60',
    detail: 'One link added to an existing, relevant article.',
  },
];

const TERMS = [
  { label: 'Duration', value: 'Permanent, guaranteed live for at least 12 months. If I remove a placement sooner, I replace it or refund it.' },
  { label: 'Links', value: 'Marked rel="sponsored", as Google requires for paid placements.' },
  { label: 'Payment', value: '100% upfront by PayPal, invoiced once I approve the content.' },
  { label: 'Turnaround', value: 'Live within 3 business days of payment.' },
];

const GUIDELINES = [
  'Original and unpublished, in English or Indonesian.',
  'On tech, software, IoT, business or productivity.',
  'No gambling, adult content, CBD or drugs, crypto schemes, payday loans or pharma.',
  'I may edit for quality and can decline content that does not fit.',
  'Every paid post is labelled as sponsored.',
];

const STEPS = [
  'Email the topic or draft and the target URL.',
  'I confirm the fit and send a PayPal invoice.',
  'You pay, and the post goes live within 3 business days.',
];

export default function WriteForUsPage() {
  return (
    <div className="page-container section-spacing">
      <article className="max-w-3xl space-y-10">
        <header className="space-y-4">
          <span className="section-label">Write for us</span>
          <h1 className="heading-lg">Guest posts and link insertions</h1>
          <p className="text-body">
            Paid placements on <strong>glassgallery.my.id</strong>, published under{' '}
            <Link href="/sponsored" className="text-accent hover:underline">
              Guest posts
            </Link>
            .
          </p>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {RATES.map((rate) => (
            <div key={rate.name} className="card-surface p-7 space-y-3">
              <p className="mono-meta">{rate.name}</p>
              <p className="heading-md">{rate.price}</p>
              <p className="text-sm-body text-text/70">{rate.detail}</p>
            </div>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Terms</h2>
          <dl className="space-y-3">
            {TERMS.map((term) => (
              <div key={term.label} className="grid grid-cols-1 sm:grid-cols-[8rem_1fr] gap-1 sm:gap-4">
                <dt className="mono-meta pt-1">{term.label}</dt>
                <dd className="text-body">{term.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">Guidelines</h2>
          <ul className="text-body list-disc pl-5 space-y-2">
            {GUIDELINES.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="heading-md">How it works</h2>
          <ol className="text-body list-decimal pl-5 space-y-2">
            {STEPS.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        </section>

        <section className="card-surface p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-body">Ready to pitch?</p>
          <a href={MAILTO} className="btn-primary w-fit">
            Email {CONTACT_EMAIL}
          </a>
        </section>
      </article>
    </div>
  );
}
