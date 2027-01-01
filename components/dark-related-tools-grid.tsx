import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { schedulingTools } from '@/lib/tool-content';
import { CORE_DASHBOARD_TOOLS } from '@/lib/dashboard-tools';

interface RelatedCardItem {
  title: string;
  description: string;
  href: string;
  category: string;
}

export function DarkRelatedToolsGrid({
  currentSlug,
  items,
  heading = 'Explore related tools',
}: {
  currentSlug?: string;
  items?: RelatedCardItem[];
  heading?: string;
}) {
  const candidates: RelatedCardItem[] =
    items && items.length > 0
      ? items
      : [
          ...CORE_DASHBOARD_TOOLS.filter(
            (t) => !currentSlug || !t.publicHref.endsWith(`/${currentSlug}`)
          )
            .slice(0, 3)
            .map((t) => ({
              title: t.name,
              description: t.description,
              href: t.publicHref,
              category: t.category,
            })),
          ...schedulingTools
            .filter((t) => t.slug !== currentSlug)
            .map((t) => ({
              title: t.title,
              description: t.description,
              href: `/tools/${t.slug}`,
              category: 'Scheduling Tool',
            })),
        ];

  const seenHrefs = new Set<string>();
  const cards: RelatedCardItem[] = [];
  for (const card of candidates) {
    if (seenHrefs.has(card.href)) continue;
    seenHrefs.add(card.href);
    cards.push(card);
    if (cards.length >= 6) break;
  }

  return (
    <section
      aria-label="Related tools"
      className="mt-16 border-t border-border bg-neutral-950 text-white"
    >
      <div className="container mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs text-neutral-400">Continue your workflow</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {heading}
            </h2>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-300 transition-colors hover:text-white"
          >
            <span>View all tools</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group flex flex-col justify-between border border-white/10 bg-neutral-900/90 p-6 transition-colors duration-200 hover:border-white/30 hover:bg-neutral-900"
            >
              <div>
                <p className="text-xs text-neutral-400">{card.category}</p>
                <h3 className="mt-2 flex items-start justify-between gap-3 text-lg font-semibold tracking-tight text-white">
                  <span>{card.title}</span>
                  <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-300">
                  {card.description}
                </p>
              </div>
              <span className="mt-5 text-xs font-medium text-neutral-400 transition-colors group-hover:text-white">
                Open tool
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
