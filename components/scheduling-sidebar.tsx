import Link from 'next/link';
import { schedulingTools } from '@/lib/tool-content';
import { AdSkyscraper300x600 } from '@/components/ad-units';

export function SchedulingSidebar({ current }: { current: string }) {
  return (
    <aside className="lg:sticky lg:top-24 self-start space-y-6" aria-label="Scheduling resources">
      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Related scheduling tools</h2>
        <nav className="mt-3 space-y-1">
          {schedulingTools.filter(tool => tool.slug !== current).slice(0, 7).map(tool =>
            <Link key={tool.slug} href={`/tools/${tool.slug}`} className="block rounded-md px-3 py-2 text-sm hover:bg-accent">{tool.title}</Link>
          )}
        </nav>
      </section>
      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Plan a fairer team</h2>
        <div className="mt-3 space-y-2 text-sm">
          <Link className="block text-primary hover:underline" href="/remote-work/meeting-rotation-planner">Meeting rotation planner</Link>
          <Link className="block text-primary hover:underline" href="/remote-work/timezone-collaboration-guide">Timezone collaboration guide</Link>
          <Link className="block text-primary hover:underline" href="/guides/what-is-daylight-saving-time">DST scheduling guide</Link>
        </div>
      </section>
      <AdSkyscraper300x600 startIndex={1} />
    </aside>
  );
}

