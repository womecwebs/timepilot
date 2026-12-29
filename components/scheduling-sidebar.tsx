import Link from 'next/link';
import { schedulingTools } from '@/lib/tool-content';
import { AdSkyscraper300x600 } from '@/components/ad-units';

export function SchedulingSidebar({ current }: { current: string }) {
  return (
    <aside
      className="lg:sticky lg:top-24 self-start rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/90 dark:bg-neutral-900/90 p-5 backdrop-blur-sm space-y-6"
      aria-label="Scheduling resources"
    >
      <section>
        <h2 className="text-sm font-semibold text-foreground">Creator &amp; daily tools</h2>
        <nav className="mt-2.5 space-y-1">
          <Link
            href="/tools/discord-timestamp-generator"
            className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
          >
            Discord Timestamp Generator
          </Link>
          <Link
            href="/tools/creator-drop-planner"
            className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
          >
            Creator Drop Planner
          </Link>
          <Link
            href="/tools/dst-mismatch-radar"
            className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
          >
            DST Mismatch Radar
          </Link>
          <Link
            href="/tools/business-days-calculator"
            className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
          >
            Business Days Calculator
          </Link>
          <Link
            href="/tools"
            className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
          >
            All Tools Hub
          </Link>
        </nav>
      </section>

      <section className="border-t border-neutral-200 dark:border-neutral-800 pt-5">
        <h2 className="text-sm font-semibold text-foreground">Related scheduling tools</h2>
        <nav className="mt-2.5 space-y-1">
          {schedulingTools
            .filter((tool) => tool.slug !== current)
            .slice(0, 6)
            .map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="block rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-neutral-200/70 dark:hover:bg-neutral-800/70 hover:text-foreground transition-colors"
              >
                {tool.title}
              </Link>
            ))}
        </nav>
      </section>

      <section className="border-t border-neutral-200 dark:border-neutral-800 pt-5">
        <h2 className="text-sm font-semibold text-foreground">Plan a fairer team</h2>
        <div className="mt-2.5 space-y-2 text-sm">
          <Link
            className="block text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
            href="/remote-work/meeting-rotation-planner"
          >
            Meeting rotation planner
          </Link>
          <Link
            className="block text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
            href="/remote-work/timezone-collaboration-guide"
          >
            Timezone collaboration guide
          </Link>
          <Link
            className="block text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
            href="/guides/what-is-daylight-saving-time"
          >
            DST scheduling guide
          </Link>
        </div>
      </section>

      <AdSkyscraper300x600 startIndex={1} />
    </aside>
  );
}
