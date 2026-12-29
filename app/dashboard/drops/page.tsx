import { CreatorDropClient } from '@/components/creator-drop-client';

export default function DashboardDropsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-neutral-400">Creators &amp; Events · Tool 09</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          Creator Drop Planner
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Schedule YouTube Premieres, Twitch streams, and global product launches across 10+ regions with embeddable countdowns.
        </p>
      </div>
      <CreatorDropClient />
    </div>
  );
}
