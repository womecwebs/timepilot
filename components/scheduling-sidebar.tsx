import { AdSkyscraper300x600 } from '@/components/ad-units';

/**
 * Right sidebar for non-dashboard scheduling tool pages.
 * Keeps strictly affiliate cards/skyscraper here while Related Tools render
 * as dark cards above the footer via <DarkRelatedToolsGrid />.
 */
export function SchedulingSidebar({
  startIndex = 1,
}: {
  current?: string;
  startIndex?: number;
}) {
  return (
    <div className="w-full lg:w-[300px] lg:shrink-0" aria-label="Partner offers">
      <AdSkyscraper300x600 startIndex={startIndex} />
    </div>
  );
}
