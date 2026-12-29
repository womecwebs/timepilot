export type DashboardToolId =
  | 'team'
  | 'scrubber'
  | 'polls'
  | 'clocks'
  | 'converter'
  | 'business-days'
  | 'dst-radar'
  | 'discord'
  | 'drops'
  | 'travel';

export interface CoreDashboardTool {
  id: DashboardToolId;
  order: number;
  name: string;
  shortName: string;
  category: 'Teams & Meetings' | 'Clocks & Math' | 'Creators & Events' | 'Travel';
  publicHref: string;
  dashboardHref: string;
  description: string;
  retentionHook: string;
}

/**
 * Single source of truth for TimePilot's 10 core dashboard tools.
 * Public URLs remain canonical & indexed in sitemap.xml.
 * Dashboard routes mirror the exact engines inside /dashboard/* (noindex).
 */
export const CORE_DASHBOARD_TOOLS: readonly CoreDashboardTool[] = [
  {
    id: 'team',
    order: 1,
    name: 'Team Timezone Planner',
    shortName: 'Team Planner',
    category: 'Teams & Meetings',
    publicHref: '/team-timezone-planner',
    dashboardHref: '/dashboard/team',
    description: 'Shared rosters, Sun–Thu & Mon–Fri shifts, handoff notes, and meeting fairness rotation.',
    retentionHook: 'Collaborate daily with live team updates',
  },
  {
    id: 'scrubber',
    order: 2,
    name: '24h Time Scrubber',
    shortName: 'Time Scrubber',
    category: 'Teams & Meetings',
    publicHref: '/tools/meeting-time-calculator',
    dashboardHref: '/dashboard/scrubber',
    description: 'Drag across 24 hours with up to 8 zones and copy Slack, Discord, or email invites.',
    retentionHook: 'Save reusable team presets',
  },
  {
    id: 'polls',
    order: 3,
    name: 'Async Meeting Polls',
    shortName: 'Meeting Polls',
    category: 'Teams & Meetings',
    publicHref: '/poll',
    dashboardHref: '/dashboard/polls',
    description: 'Collect guest availability votes in local timezones, rank consensus, and export .ics.',
    retentionHook: 'Track live votes & finalize slots',
  },
  {
    id: 'clocks',
    order: 4,
    name: 'World Clock Board',
    shortName: 'World Clocks',
    category: 'Clocks & Math',
    publicHref: '/clock',
    dashboardHref: '/dashboard/clocks',
    description: 'Live pinned city clocks with day/night cues, offsets, and one-click timestamp copy.',
    retentionHook: 'Pin your key client & team cities',
  },
  {
    id: 'converter',
    order: 5,
    name: 'Time Zone Converter',
    shortName: 'Converter',
    category: 'Clocks & Math',
    publicHref: '/time-converter',
    dashboardHref: '/dashboard/converter',
    description: 'Date-aware wall-clock conversion across IANA zones with DST transition accuracy.',
    retentionHook: 'Instant copy & shareable links',
  },
  {
    id: 'business-days',
    order: 6,
    name: 'Business Days Calculator',
    shortName: 'Business Days',
    category: 'Clocks & Math',
    publicHref: '/tools/business-days-calculator',
    dashboardHref: '/dashboard/business-days',
    description: 'Contract SLA and sprint day math with cached public holidays and custom weekends.',
    retentionHook: 'Plan international deadlines accurately',
  },
  {
    id: 'dst-radar',
    order: 7,
    name: 'DST Mismatch Radar',
    shortName: 'DST Radar',
    category: 'Clocks & Math',
    publicHref: '/tools/dst-mismatch-radar',
    dashboardHref: '/dashboard/dst-radar',
    description: 'Spot US vs Europe vs Australia clock-change gap weeks and download .ics reminders.',
    retentionHook: 'Never miss a 1-hour shift again',
  },
  {
    id: 'discord',
    order: 8,
    name: 'Discord Timestamps',
    shortName: 'Discord Tags',
    category: 'Creators & Events',
    publicHref: '/tools/discord-timestamp-generator',
    dashboardHref: '/dashboard/discord',
    description: 'Generate all 7 live <t:UNIX:*> formats, decode Unix stamps, and copy announcement blocks.',
    retentionHook: 'One-click community event posts',
  },
  {
    id: 'drops',
    order: 9,
    name: 'Creator Drop Planner',
    shortName: 'Creator Drops',
    category: 'Creators & Events',
    publicHref: '/tools/creator-drop-planner',
    dashboardHref: '/dashboard/drops',
    description: 'Plan YouTube Premieres, Twitch streams, and product launches across 10+ global regions.',
    retentionHook: 'Share live embeddable countdowns',
  },
  {
    id: 'travel',
    order: 10,
    name: 'Travel & Jet Lag Suite',
    shortName: 'Travel & Jet Lag',
    category: 'Travel',
    publicHref: '/arrival-time-calculator',
    dashboardHref: '/dashboard/travel',
    description: 'Date-Line-safe multi-leg flight arrivals paired with circadian jet lag recovery schedules.',
    retentionHook: 'Arrive sharp on international trips',
  },
];

export const MEGA_MENU_GROUPS = [
  {
    heading: 'Teams & Scheduling',
    items: [
      { name: 'Team Timezone Planner', href: '/team-timezone-planner', description: 'Rosters, shifts & handoffs' },
      { name: '24h Time Scrubber', href: '/tools/meeting-time-calculator', description: 'Drag overlap & copy invites' },
      { name: 'Meeting Planner', href: '/meeting-planner', description: 'Score best global slots' },
      { name: 'Async Meeting Polls', href: '/poll', description: 'No-login timezone voting' },
      { name: 'Business Hours', href: '/business-hours', description: 'Office overlap windows' },
    ],
  },
  {
    heading: 'World Clocks & Math',
    items: [
      { name: 'World Clock', href: '/clock', description: 'Live time in 58+ cities' },
      { name: 'Time Converter', href: '/time-converter', description: 'Date-aware zone math' },
      { name: 'Time Difference', href: '/time-difference', description: 'Exact gap between cities' },
      { name: 'Business Days Calc', href: '/tools/business-days-calculator', description: 'SLA math & holiday cache' },
      { name: 'DST Mismatch Radar', href: '/tools/dst-mismatch-radar', description: 'Clock-change gap weeks' },
    ],
  },
  {
    heading: 'Creators & Developers',
    items: [
      { name: 'Discord Timestamps', href: '/tools/discord-timestamp-generator', description: 'All 7 live <t:UNIX:*> tags' },
      { name: 'Creator Drop Planner', href: '/tools/creator-drop-planner', description: 'Global launch countdowns' },
      { name: 'Embed Widgets', href: '/widgets', description: 'Countdown & overlap iframes' },
      { name: 'Public Time API', href: '/tools/time-api-playground', description: 'Free /api/v1/* endpoints' },
      { name: 'UTC Offset Calculator', href: '/tools/utc-offset-calculator', description: 'IANA date-specific offsets' },
    ],
  },
  {
    heading: 'Travel & Reference',
    items: [
      { name: 'Arrival Time Calc', href: '/arrival-time-calculator', description: 'Multi-leg Date Line math' },
      { name: 'Jet Lag Calculator', href: '/jet-lag-calculator', description: 'Light & sleep recovery plan' },
      { name: 'Daylight Saving Dates', href: '/daylight-saving-time', description: 'Upcoming DST transitions' },
      { name: 'Global Weather', href: '/weather', description: '7-day city forecasts' },
      { name: 'All Tools Hub', href: '/tools', description: 'Browse every utility' },
    ],
  },
] as const;
