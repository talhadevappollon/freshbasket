import React from 'react';

/** Fresh House Club membership card: card body takes the text colour, star and stripes take `detail`. */
export default function ClubCardIcon({ className = 'w-5 h-5', detail = '#f7f3ea' }: { className?: string; detail?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="1.5" y="5" width="21" height="14" rx="2.5" fill="currentColor" />
      <path d="m7.5 8.6 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3L4.2 11l2.3-.3z" style={{ fill: detail }} />
      <path d="M13.5 10h6M13.5 12.5h6M13.5 15h4" style={{ stroke: detail }} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
