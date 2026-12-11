import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell from '@/components/PageShell';

export const metadata: Metadata = { title: 'Blogs — Fresh House' };

export default function BlogsPage() {
  return (
    <PageShell crumb="Blogs">
      <div className="my-6 rounded-3xl border border-gold bg-white p-10 text-center">
        <h1 className="font-serif text-3xl font-bold text-forest">Our blog is coming soon</h1>
        <p className="mt-2 text-sm text-charcoal">Until then, there are ideas for your next meal in our recipes.</p>
        <Link href="/recipes" className="mt-5 inline-flex h-11 px-6 items-center rounded-full bg-forest text-ivory text-sm font-bold">
          Browse recipes
        </Link>
      </div>
    </PageShell>
  );
}
