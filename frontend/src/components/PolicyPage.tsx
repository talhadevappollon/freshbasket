import React from 'react';
import Link from 'next/link';
import PageShell from '@/components/PageShell';

// DRAFT legal copy, written from what the shop does today. The client must approve it before launch.
export default function PolicyPage({ title, sections }: { title: string; sections: [string, string][] }) {
  return (
    <PageShell crumb={title} className="max-w-3xl">
      <h1 className="text-3xl font-bold text-forest">{title}</h1>
      {sections.map(([heading, text]) => (
        <section key={heading} className="mt-6">
          <h2 className="text-lg font-bold text-forest">{heading}</h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-charcoal">{text}</p>
        </section>
      ))}
      <p className="mt-8 mb-6 text-sm text-slate-600">
        Questions?{' '}
        <Link href="/contact" className="font-bold text-forest underline underline-offset-4">
          Contact us
        </Link>
        .
      </p>
    </PageShell>
  );
}
