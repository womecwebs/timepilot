import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { AdRectangle300x250, AdSkyscraper300x600 } from '@/components/ad-units';
import type { HeadingAnchor } from '@/lib/editorial-utils';

interface SidebarLink {
  href: string;
  label: string;
}

interface EditorialSidebarProps {
  headings?: HeadingAnchor[];
  relatedLinks?: SidebarLink[];
  adStartIndex?: number;
  skyscraperStartIndex?: number;
  cityName?: string;
}

const defaultToolLinks: SidebarLink[] = [
  { href: '/time-converter', label: 'Time Zone Converter' },
  { href: '/time-difference', label: 'Time Difference Calculator' },
  { href: '/meeting-planner', label: 'Meeting Planner' },
  { href: '/jet-lag-calculator', label: 'Jet Lag Calculator' },
  { href: '/daylight-saving-time', label: 'DST Checker' },
];

/**
 * Sticky editorial right sidebar with light-dark surface tint,
 * small border radius, table of contents, related links, and affiliate ad units.
 */
export function EditorialSidebar({
  headings = [],
  relatedLinks = defaultToolLinks,
  adStartIndex = 0,
  skyscraperStartIndex = 2,
  cityName,
}: EditorialSidebarProps) {
  return (
    <aside
      aria-label="Article resources and partner offers"
      className="w-full space-y-6 lg:sticky lg:top-24 lg:self-start"
    >
      <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/90 dark:bg-neutral-900/90 p-5 backdrop-blur-sm space-y-6">
        {headings.length > 0 && (
          <nav aria-label="On this page">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
              On this page
            </h2>
            <ul className="space-y-2 text-sm">
              {headings.map((item, idx) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="flex items-start gap-2 text-neutral-600 dark:text-neutral-300 transition-colors hover:text-neutral-950 dark:hover:text-white leading-snug"
                  >
                    <span className="mt-0.5 font-mono text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{item.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {headings.length > 0 && <div className="h-px bg-neutral-200 dark:bg-neutral-800" />}

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
            Partner travel offer
          </h2>
          <AdRectangle300x250 startIndex={adStartIndex} cityName={cityName} />
        </div>

        <div className="h-px bg-neutral-200 dark:bg-neutral-800" />

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
            Plan with TimePilot
          </h2>
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {relatedLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex items-center justify-between py-2.5 text-sm font-medium text-neutral-700 dark:text-neutral-200 transition-colors hover:text-neutral-950 dark:hover:text-white"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-900 dark:group-hover:text-white"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="h-px bg-neutral-200 dark:bg-neutral-800" />

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-3">
            Featured deals
          </h2>
          <AdSkyscraper300x600 startIndex={skyscraperStartIndex} cityName={cityName} />
        </div>
      </div>
    </aside>
  );
}
