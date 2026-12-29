import { SchedulingWorkbench } from '@/components/scheduling-workbench';

export default function DashboardScrubberPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-neutral-400">Teams &amp; Meetings · Tool 02</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          24h Time Scrubber
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Drag across 24 hours with up to 8 zones, check DST and holidays, and export Slack, Discord, or email invites.
        </p>
      </div>
      <SchedulingWorkbench purpose="meeting" />
    </div>
  );
}
