import Link from 'next/link';
import { ArrowUpRight, Plane, Moon } from 'lucide-react';
import { CORE_DASHBOARD_TOOLS } from '@/lib/dashboard-tools';

const travelTool = CORE_DASHBOARD_TOOLS.find((t) => t.id === 'travel');

export default function DashboardTravelPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <p className="text-xs text-neutral-400">Travel · Tool 10</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          Travel &amp; Jet Lag Suite
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          {travelTool?.description}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/arrival-time-calculator"
          className="group border border-white/10 bg-neutral-900/60 p-6 flex flex-col justify-between gap-6 transition-colors hover:border-white/30"
        >
          <div className="space-y-3">
            <Plane className="h-6 w-6 text-white" />
            <h2 className="text-lg font-semibold text-white">Multi-Leg Arrival Calculator</h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Calculate exact local landing dates and layover buffers across the International Date Line using 60+ IATA airports and IANA timezone transitions.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
            <span>Open Arrival Calculator</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </Link>

        <Link
          href="/jet-lag-calculator"
          className="group border border-white/10 bg-neutral-900/60 p-6 flex flex-col justify-between gap-6 transition-colors hover:border-white/30"
        >
          <div className="space-y-3">
            <Moon className="h-6 w-6 text-white" />
            <h2 className="text-lg font-semibold text-white">Jet Lag Recovery Planner</h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Build a day-by-day circadian light, darkness, caffeine cutoff, and sleep adjustment schedule with downloadable .ics calendar blocks.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
            <span>Open Jet Lag Planner</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </Link>
      </div>

      <div className="border border-white/10 bg-neutral-900/40 p-5 text-xs text-neutral-300 space-y-2">
        <p className="font-semibold text-white">Quick route links</p>
        <div className="flex flex-wrap gap-3">
          {[
            ['NYC → London', '/jet-lag/new-york/london'],
            ['London → Tokyo', '/jet-lag/london/tokyo'],
            ['San Francisco → Sydney', '/jet-lag/san-francisco/sydney'],
            ['Dubai → Singapore', '/jet-lag/dubai/singapore'],
          ].map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="border border-white/20 px-3 py-1.5 text-neutral-200 transition-colors hover:border-white hover:text-white"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
