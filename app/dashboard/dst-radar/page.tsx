import { DstRadarClient } from '@/components/dst-radar-client';

export default function DashboardDstRadarPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-neutral-400">Clocks &amp; Math · Tool 07</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          DST Mismatch Radar
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Spot upcoming Daylight Saving Time divergence weeks across team offices and export .ics calendar warnings.
        </p>
      </div>
      <DstRadarClient />
    </div>
  );
}
