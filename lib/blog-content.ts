export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  dateModified: string;
  readTime: string;
  content: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'how-to-beat-jet-lag-guide',
    title: 'How to Beat Jet Lag: A Complete Guide',
    excerpt:
      'Discover proven strategies to minimize jet lag when traveling across time zones, including pre-travel preparation, in-flight tips, and post-arrival recovery.',
    category: 'Jet Lag',
    author: 'TimePilot Team',
    date: '2024-01-15',
    dateModified: '2026-12-27',
    readTime: '8 min',
    content: `
## Understanding Jet Lag

Jet lag occurs when your body's internal clock (circadian rhythm) is disrupted by crossing multiple time zones quickly. The more time zones you cross, the stronger the symptoms can feel.

Common symptoms include:
- Fatigue and daytime sleepiness
- Difficulty falling asleep or waking too early
- Trouble concentrating or slower reaction times
- Digestive changes
- Irritability and mood shifts

## Before You Travel

Preparation is key to minimizing jet lag:

1. **Adjust your sleep schedule gradually**: Start shifting your bedtime by 30 to 60 minutes each day for a few days before a long trip.
2. **Stay hydrated**: Drink water consistently in the days leading up to your flight.
3. **Start well rested**: Sleep debt amplifies every symptom of crossing time zones.
4. **Choose flights strategically**: Whenever practical, pick an arrival time that makes it easy to stay awake until local evening.

## During the Flight

1. **Stay hydrated**: Cabin air is very dry. Keep water handy and pace yourself.
2. **Move periodically**: Stand up and stretch every hour or two to support circulation.
3. **Switch your watch early**: Set your watch or phone to destination time to align your expectations.
4. **Limit caffeine and alcohol**: Both interfere with sleep quality and hydration.
5. **Sleep intentionally**: If it is nighttime at your destination, use an eye mask and earplugs to rest; if it is daytime, stay awake where realistic.

## After Arrival

1. **Use natural sunlight correctly**: Light is the strongest signal for resetting your circadian clock. After **eastward travel**, seek **morning sunlight** to advance your clock; after **westward travel**, seek **late-afternoon or evening light** to delay it.
2. **Stay lightly active**: A walk outdoors combines gentle exercise with natural daylight.
3. **Adopt local meal times**: Regular local meals reinforce circadian cues for your digestive clock.
4. **Keep naps short**: If you need a nap, cap it at 20 to 30 minutes so you protect nighttime sleep.
5. **Be cautious with melatonin**: If you are considering melatonin, speak with a healthcare professional about safe timing and dosing.

## Recovery Timeline

A common rule of thumb is roughly one day per time zone crossed, though direction matters:
- **Westward travel** is generally easier because staying up later feels more natural than forcing an earlier bedtime.
- **Short trips (under 4 days)** often benefit from staying closer to your home schedule rather than aggressively pre-shifting.

*Note: This article provides general educational guidance, not medical advice.*
`,
  },
  {
    slug: 'best-tools-for-remote-teams',
    title: 'Best Tools for Remote Teams Working Across Time Zones',
    excerpt:
      'A practical guide to tools and habits for managing distributed teams across multiple time zones, from overlap planners to async documentation.',
    category: 'Remote Work',
    author: 'TimePilot Team',
    date: '2024-01-10',
    dateModified: '2026-12-27',
    readTime: '6 min',
    content: `
## The Challenge of Time Zone Management

Coordinating a distributed team across multiple continents requires both clear norms and reliable tools. Without them, the same regions end up taking inconvenient calls every week and small questions stall overnight.

## Core Scheduling Tools

- **TimePilot Meeting Time Calculator**: Compare participant cities side by side, score half-hour windows for fairness and sleep protection, and export Google Calendar or ICS invites.
- **World Clock & DST Checker**: Track date-specific UTC offsets so mismatched daylight-saving weeks do not surprise recurring calls.
- **Calendar Apps with Secondary Zones**: Displaying two or three reference zones directly in your calendar reduces daily conversion mistakes.

## Communication Habits That Scale

1. **Async by default, sync by design**: Write clear context in chat or docs first, and reserve scarce live overlap hours for decisions, brainstorming, and unblockers.
2. **Protect overlap windows**: Identify 2 to 4 shared working hours and avoid filling them with status updates that could be written.
3. **Rotate inconvenient meetings**: If no hour is comfortable for everyone, rotate early and late slots predictably so the burden is shared fairly.
4. **Record key discussions**: Recording important calls lets distant teammates review decisions without losing sleep.

## Documentation Essentials

- Maintain a single source of truth for project state, owners, and deadlines.
- Use short screen recordings for walkthroughs and design reviews.
- Write handoff notes assuming the reader wakes up six hours after you log off.

## Team Calendar Hygiene

1. List your city or IANA timezone (not only a temporary abbreviation) in your team profile.
2. Always include the date and named zone when proposing meeting times.
3. Use 24-hour notation when collaborating internationally to prevent AM/PM mistakes.
4. Respect off-hours and schedule non-urgent messages for the recipient's morning.
`,
  },
  {
    slug: 'understanding-daylight-saving-time',
    title: 'Understanding Daylight Saving Time Around the World',
    excerpt:
      'Learn when and why countries observe Daylight Saving Time, why US and European dates differ, and how to prevent one-hour scheduling errors.',
    category: 'Time Zones',
    author: 'TimePilot Team',
    date: '2024-01-05',
    dateModified: '2026-12-27',
    readTime: '6 min',
    content: `
## What Daylight Saving Time Actually Does

Daylight Saving Time (DST) is a seasonal civil-time policy that shifts local clocks—typically forward by one hour in spring and back by one hour in autumn—to extend evening daylight during warmer months.

The underlying UTC instant never changes; only the local label assigned to it shifts.

## Why Scheduling Breaks Twice a Year

Most teams assume the difference between two cities is permanent. In reality, regions switch clocks on **different calendars**:

- **United States & Canada**: Second Sunday in March to first Sunday in November.
- **European Union & United Kingdom**: Last Sunday in March to last Sunday in October.
- **Australia (most states)**: First Sunday in October to first Sunday in April (Southern Hemisphere summer).
- **Many countries (Japan, India, Singapore, UAE, China)**: Do not observe DST at all.

Because of these mismatched dates, New York and London are normally 5 hours apart—but temporarily **4 hours apart** for a few weeks each spring and autumn.

## Nonexistent and Ambiguous Local Times

- **Spring forward gap**: When clocks jump from 02:00 to 03:00, local times like 02:30 never exist on that date.
- **Fall back overlap**: When clocks roll back from 02:00 to 01:00, local times like 01:30 happen twice.

Using a date-aware converter backed by the **IANA Time Zone Database** surfaces both edge cases automatically instead of guessing a fixed offset.

## Checklist for DST Transition Weeks

1. Always attach a named timezone (such as \`America/New_York\` or \`Europe/London\`) to calendar invites—never a fixed offset like \`UTC-5\`.
2. Decide whether recurring meetings follow one hub's local clock or stay anchored to UTC.
3. Re-confirm cross-border calls a week before March and October/November transitions.
4. Use the [TimePilot Daylight Saving Time Checker](/daylight-saving-time) to preview regional schedules.
`,
  },
  {
    slug: 'scheduling-meetings-across-zones',
    title: 'How to Schedule Meetings Across Time Zones Efficiently',
    excerpt:
      'Step-by-step practices for picking fair meeting times across continents, handling half-hour zones, and sending timezone-safe calendar invites.',
    category: 'Meeting Planning',
    author: 'TimePilot Team',
    date: '2024-01-01',
    dateModified: '2026-12-27',
    readTime: '7 min',
    content: `
## Start With Cities, Not Abbreviations

Abbreviations such as **CST**, **IST**, or **EST** are notoriously ambiguous:
- **IST** can refer to India Standard Time (UTC+05:30), Irish Standard Time (UTC+01:00), or Israel Standard Time (UTC+02:00/+03:00).
- **CST** can mean Central Standard Time (North America), China Standard Time, or Cuba Standard Time.
- Teams frequently write "EST" in July when Eastern Daylight Time (EDT) is actually active.

Always confirm each participant's **city** or **IANA timezone identifier**.

## Account for Half-Hour and Quarter-Hour Offsets

Standard whole-hour grids silently miss teams in **India (UTC+05:30)**, **Nepal (UTC+05:45)**, **Adelaide (UTC+09:30/+10:30)**, and **Newfoundland (UTC-03:30/-02:30)**. Always evaluate 30-minute or 15-minute boundaries when coordinating globally.

## How to Score a Fair Meeting Slot

A great global meeting time balances four factors:
1. **Business-hour fit**: Check each city's realistic start and end window (including regional workweeks such as Sunday–Thursday in parts of the Middle East).
2. **Sleep protection**: Avoid pushing any participant into late-night or pre-dawn hours unless it is genuinely urgent.
3. **Duration awareness**: A 90-minute workshop can easily push an edge slot past 6:00 PM locally.
4. **Fairness over time**: Rotate any unavoidable inconvenience across recurring meetings.

## Send Timezone-Safe Invitations

- Always send a proper calendar invite (Google Calendar or \`.ics\` file) rather than relying solely on plain text.
- Write out both the date and city times in the message body so everyone can double-check at a glance.
- Verify public holidays before locking in important launches or quarterly reviews.

Try the [TimePilot Meeting Time Calculator](/tools/meeting-time-calculator) to rank sleep-friendly slots across up to eight cities.
`,
  },
  {
    slug: 'digital-nomad-time-zone-tips',
    title: 'Time Zone Tips for Digital Nomads',
    excerpt:
      'Stay productive and protect your sleep while working remotely across continents—from split-day routines to client communication habits.',
    category: 'Digital Nomad',
    author: 'TimePilot Team',
    date: '2023-12-28',
    dateModified: '2026-12-27',
    readTime: '6 min',
    content: `
## The Reality of Working Across Big Gaps

Working for a US or European team from Southeast Asia or Latin America sounds effortless until a 10- to 12-hour difference starts turning simple questions into two-day email loops.

## Build a Sustainable Split-Day Routine

Experienced nomads rarely try to mirror an entire night shift. Instead, they protect a predictable daily rhythm:
1. **Ring-fence one live overlap block** (2 to 3 hours in your morning or early evening) for standups, pairing, and live feedback.
2. **Use non-overlap hours for deep work**—coding, writing, design, and planning without chat interruptions.
3. **Disconnect cleanly outside both blocks** so you avoid "always-on" notification fatigue.

## Write Better Async Handoffs

When teammates read your updates hours later, eliminate back-and-forth with structured notes:
- **Current status**: What shipped or changed today.
- **Open decision**: Exactly what you need approved or answered.
- **Default action**: What you will do next if no objection arrives before your next shift.

## Travel Days Without Missed Meetings

- **Update your calendar timezone consciously**: Double-check whether laptop and phone automatically switched after landing.
- **Watch out for day rollovers**: Crossing the Pacific or traveling eastward overnight can move a Monday afternoon call into Tuesday morning.
- **Check regional holidays & connectivity**: Confirm local weekends and national holidays before committing to live launches.

Use the [Team Timezone Planner](/team-timezone-planner) and [Time Zone Converter](/time-converter) to preview new destinations before booking flights.
`,
  },
  {
    slug: 'world-time-zones-explained',
    title: 'World Time Zones Explained Simply',
    excerpt:
      'A beginner-friendly guide to UTC, GMT, longitude, half-hour offsets, the International Date Line, and how to calculate time differences accurately.',
    category: 'Time Zones',
    author: 'TimePilot Team',
    date: '2023-12-20',
    dateModified: '2026-12-27',
    readTime: '5 min',
    content: `
## Why Time Zones Exist

Earth rotates 360 degrees roughly every 24 hours, which equals **15 degrees of longitude per hour**. Before railways and telegraphs, every town kept its own local solar noon. Standardized regional time zones were adopted in the late 19th century so timetables, commerce, and communication could stay synchronized.

## UTC vs. GMT

- **UTC (Coordinated Universal Time)** is the modern atomic-clock reference standard used globally for computing, aviation, and scheduling. It never observes daylight saving time.
- **GMT (Greenwich Mean Time)** is both a historical solar standard and the civil time zone used by the UK in winter (switching to BST in summer).

## Why Borders Matter More Than Longitude

If time zones followed strict 15-degree stripes, countries would be split awkwardly down the middle. Instead, governments set civil time to match borders, trade partners, and commuting patterns. That is why:
- **China** uses one national zone (\`Asia/Shanghai\`, UTC+08:00) despite spanning five solar bands.
- **India** uses a single half-hour zone (\`Asia/Kolkata\`, UTC+05:30).
- **Nepal** uses a quarter-hour zone (\`Asia/Kathmandu\`, UTC+05:45).
- Offsets worldwide actually span from **UTC-12:00** to **UTC+14:00**—more than 24 zones!

## The International Date Line

Roughly opposite Greenwich near 180° longitude lies the **International Date Line**, where the calendar date shifts by one full day. Traveling **westward** across it moves the calendar forward a day; traveling **eastward** repeats a calendar day.

## How to Calculate Any Time Difference Reliably

1. Look up each city's **current offset on the specific date** (accounting for DST).
2. Subtract City A's offset from City B's offset:
   - Example: New York (\`UTC-05:00\`) to Tokyo (\`UTC+09:00\`) → \`+9 - (-5) = +14 hours\` (Tokyo is 14 hours ahead).
3. Watch for **day rollover**: if adding the difference pushes past \`24:00\` or below \`00:00\`, advance or subtract the calendar date.

Skip the mental math anytime with the [TimePilot Time Difference Calculator](/time-difference).
`,
  },
];

export const blogCategories = [
  'All',
  'Time Zones',
  'Jet Lag',
  'Remote Work',
  'Meeting Planning',
  'Digital Nomad',
] as const;

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}
