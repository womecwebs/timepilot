import { PollBuilderClient } from '@/components/poll-builder-client';

export default function DashboardPollsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-neutral-400">Teams &amp; Meetings · Tool 03</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          Async Meeting Polls
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Propose 2–6 candidate UTC slots, share voting links where guests pick times in their local zone, and finalize winners cleanly.
        </p>
      </div>
      <PollBuilderClient />
    </div>
  );
}
