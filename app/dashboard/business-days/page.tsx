import { BusinessDaysClient } from '@/components/business-days-client';

export default function DashboardBusinessDaysPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-neutral-400">Clocks &amp; Math · Tool 06</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          Business Days Calculator
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Calculate international working days, SLA deadlines, and public holiday exclusions across custom weekends.
        </p>
      </div>
      <BusinessDaysClient />
    </div>
  );
}
