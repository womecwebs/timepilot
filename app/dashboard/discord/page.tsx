import { DiscordTimestampClient } from '@/components/discord-timestamp-client';

export default function DashboardDiscordPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-neutral-400">Creators &amp; Events · Tool 08</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          Discord Timestamp Generator
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Generate all 7 live &lt;t:UNIX:*&gt; formats, decode Unix stamps, and copy ready-to-paste announcement blocks.
        </p>
      </div>
      <DiscordTimestampClient />
    </div>
  );
}
