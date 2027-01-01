'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/**
 * Visible, small-size affiliate disclaimer placed directly above the footer.
 * Uses the exact site background color (`bg-background`) with zero blue tint.
 */
export function AffiliateDisclaimerBar() {
  const pathname = usePathname();
  if (pathname?.startsWith('/embed')) return null;

  return (
    <div className="border-t border-border bg-background">
      <div className="container mx-auto px-4 py-3 text-center">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Affiliate disclaimer: Some travel booking and gear links on TimePilot are affiliate links. As an Amazon Associate I earn from qualifying purchases. If you book or buy through affiliate links on this site, we may earn a small commission at no extra cost to you.{' '}
          <Link
            href="/affiliate-disclosure"
            className="text-foreground underline underline-offset-2 hover:text-muted-foreground whitespace-nowrap"
          >
            Read full disclosure
          </Link>
        </p>
      </div>
    </div>
  );
}
