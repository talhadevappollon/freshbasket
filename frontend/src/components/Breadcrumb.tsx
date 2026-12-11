import React from 'react';
import Link from 'next/link';

/** "Home | Category / Sub-category", the handover's breadcrumb on every inner page. */
export default function Breadcrumb({ trail, className = 'mb-5' }: { trail: { label: string; href?: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2.5 text-sm text-forest">
        <li>
          <Link href="/" className="font-semibold text-charcoal hover:text-forest hover:underline underline-offset-4">
            Home
          </Link>
        </li>
        {trail.map((item, i) => (
          <li key={item.label} className="flex items-center gap-x-2.5 min-w-0">
            <span aria-hidden="true" className="text-slate-400">
              {i === 0 ? '|' : '/'}
            </span>
            {item.href && i < trail.length - 1 ? (
              <Link href={item.href} className="hover:underline underline-offset-4">
                {item.label}
              </Link>
            ) : (
              <span aria-current={i === trail.length - 1 ? 'page' : undefined} className="truncate">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
