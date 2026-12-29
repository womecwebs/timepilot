import { TeamPlannerClient } from '@/components/team-planner-client';
import { TeamCollabPanel } from '@/components/dashboard/team-collab-panel';

export default function DashboardTeamPage() {
  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden border border-white/10 bg-neutral-900">
        <img
          src="/images/dashboard/team-collab.jpg"
          alt="Calm distributed design studio desk at dusk"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/90 to-neutral-950/50"
        />
        <div className="relative p-6 sm:p-8 max-w-2xl space-y-2">
          <p className="text-xs text-neutral-300">Collaborative Workspace · Tool 01</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Team Timezone Planner
          </h1>
          <p className="text-sm text-neutral-300 leading-relaxed">
            Manage shared rosters, custom Sun–Thu and Mon–Fri workweeks, async handoff notes, meeting fairness rotations, and collaborator invites from one screen.
          </p>
        </div>
      </div>

      <TeamPlannerClient />
      <TeamCollabPanel />
    </div>
  );
}
