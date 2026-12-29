'use client';

import { useState } from 'react';
import { ToolSpecialistPanel } from '@/components/tool-specialist-panel';
import { SchedulingWorkbench } from '@/components/scheduling-workbench';
import { SaveToDashboardLink } from '@/components/save-to-dashboard-link';
import { CockpitFrame, CockpitHeader, CockpitTabs } from '@/components/tool-cockpit';

const SPECIALIST_META: Record<string, { tabLabel: string; subtitle: string; dashboardHref?: string }> = {
  meeting: {
    tabLabel: 'Team Presets',
    subtitle: 'Quick corridor presets, snap step & overlap guidance',
    dashboardHref: '/dashboard/scrubber',
  },
  business: {
    tabLabel: 'Live Office Board',
    subtitle: 'Real-time open/closed status with lunch-hour detection',
    dashboardHref: '/dashboard/clocks',
  },
  offset: {
    tabLabel: 'Format Matrix',
    subtitle: 'ISO-8601, RFC-2822, Military, SQL & historical offset lookup',
    dashboardHref: '/dashboard/converter',
  },
  difference: {
    tabLabel: '1-to-6 Matrix',
    subtitle: 'Base city delta vs up to 6 targets with DST drift flags',
    dashboardHref: '/dashboard/converter',
  },
  event: {
    tabLabel: 'Invite Builder',
    subtitle: 'Google, Outlook, Apple .ics & social event blurb generator',
    dashboardHref: '/dashboard/drops',
  },
  conference: {
    tabLabel: 'Agenda Converter',
    subtitle: 'Convert multi-session conference schedules to attendee time',
    dashboardHref: '/dashboard/scrubber',
  },
  shift: {
    tabLabel: 'Coverage Detector',
    subtitle: '24-hour UTC rotation gaps across APAC, EMEA & AMER',
    dashboardHref: '/dashboard/team',
  },
  call: {
    tabLabel: 'Call Etiquette',
    subtitle: 'International dialing codes & live politeness window',
    dashboardHref: '/dashboard/team',
  },
  freelancer: {
    tabLabel: 'Retainer & Signature',
    subtitle: 'Weekly capacity, client EOD cutoff & email signature',
    dashboardHref: '/dashboard/team',
  },
  holiday: {
    tabLabel: 'Holiday Compare',
    subtitle: 'Side-by-side public holidays across 42 countries',
    dashboardHref: '/dashboard/business-days',
  },
  dst: {
    tabLabel: 'DST Lookup',
    subtitle: 'Single-city transition dates & no-DST safe city filter',
    dashboardHref: '/dashboard/dst-radar',
  },
  api: {
    tabLabel: 'API Playground',
    subtitle: 'Test /api/v1/* live with curl, fetch, Python, Go & Rust snippets',
  },
};

export function UnifiedToolCockpit({
  purpose,
  title,
}: {
  purpose: string;
  title: string;
}) {
  const [view, setView] = useState<'specialist' | 'scrubber'>('specialist');
  const meta = SPECIALIST_META[purpose] || {
    tabLabel: 'Workspace',
    subtitle: 'Interactive IANA timezone engine',
  };

  return (
    <CockpitFrame>
      <CockpitHeader
        title={title}
        meta={meta.subtitle}
        actions={
          <>
            <CockpitTabs<'specialist' | 'scrubber'>
              items={[
                { id: 'specialist', label: meta.tabLabel },
                { id: 'scrubber', label: '24h Scrubber' },
              ]}
              active={view}
              onChange={setView}
              ariaLabel="Tool workspace view"
            />
            {meta.dashboardHref && (
              <SaveToDashboardLink href={meta.dashboardHref} label="Dashboard" />
            )}
          </>
        }
      />

      {view === 'specialist' ? (
        <div className="p-4">
          <ToolSpecialistPanel purpose={purpose} embedded />
        </div>
      ) : (
        <SchedulingWorkbench purpose={purpose} embedded />
      )}
    </CockpitFrame>
  );
}
