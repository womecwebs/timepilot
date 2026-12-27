export interface ToolFaq {
  question: string;
  answer: string;
}

export interface SchedulingTool {
  slug: string;
  title: string;
  description: string;
  purpose: string;
  intro: string;
  guideHeading: string;
  guideBody: string;
  steps: string[];
  mistakes: string;
  faqs: ToolFaq[];
}

export const schedulingTools: readonly SchedulingTool[] = [
  {
    slug: 'meeting-time-calculator',
    title: 'Meeting Time Calculator',
    description: 'Find the highest-quality meeting time across multiple cities with business-hour, sleep, and fairness scoring.',
    purpose: 'meeting',
    intro: 'Add every participant location and rank the day’s meeting windows by fairness and local-time quality.',
    guideHeading: 'Score fairness across every participant city',
    guideBody: 'Raw UTC offsets hide human impact. This calculator evaluates every 30-minute window on your exact meeting date, penalizing sleep hours and uneven inconvenience so distributed teams stop pushing the same region onto late-night calls.',
    steps: [
      'Add each attendee’s actual city (avoid guessing by country name or fixed offset).',
      'Pick the calendar date so upcoming DST transitions are applied automatically.',
      'Set the realistic meeting duration so late edges do not spill past closing time.',
      'Compare the top-ranked alternatives and export directly to Google Calendar or ICS.',
    ],
    mistakes: 'A 90-minute workshop starting at 16:30 looks green for a 30-minute check-in but pushes attendees past 18:00. Always match the duration dropdown to the true meeting length.',
    faqs: [
      { question: 'How is the meeting quality score calculated?', answer: 'Scores weight each city’s local band (business hours, awake hours, or sleep hours), penalize sleep disruption heavily, and factor in fairness variance across participants.' },
      { question: 'Does it support half-hour time zones like India?', answer: 'Yes. Every slot evaluates 30-minute boundaries using IANA timezone rules, so UTC+05:30 cities such as Mumbai, New Delhi, and Bangalore are aligned accurately.' },
      { question: 'Can I share a pre-filled meeting scenario?', answer: 'Yes. Use the Share URL button to copy a link containing your exact cities and date, or export an ICS invite directly.' },
    ],
  },
  {
    slug: 'business-hours-calculator',
    title: 'Business Hours Calculator',
    description: 'Compare working-hour overlap across countries and cities on a selected date.',
    purpose: 'business',
    intro: 'See where local business windows overlap and where asynchronous handoffs are more realistic.',
    guideHeading: 'Turn working-hour overlap into realistic team norms',
    guideBody: 'When teams span Europe, the Middle East, Asia, and the Americas, green overlap shrinks to just one or two precious hours per day—or disappears completely. Protecting that window for decisions instead of status updates saves everyone’s day.',
    steps: [
      'Select each office or remote team hub you need to coordinate.',
      'Inspect the heatmap to locate consecutive green business-hour blocks.',
      'Check local workweeks (e.g., Sunday–Thursday in parts of the Middle East) before locking recurring syncs.',
      'If zero overlap exists, design async handoff docs rather than forcing recurring night calls.',
    ],
    mistakes: 'Assuming Monday–Friday 09:00–17:00 applies globally misses regional norms such as 08:00 Nordic starts, half-hour Indian office openings, and Middle Eastern weekends.',
    faqs: [
      { question: 'What happens when two cities have zero overlapping business hours?', answer: 'The tool highlights the best awake-hour compromise windows so you can rotate early/late meetings fairly or switch routine updates to async.' },
      { question: 'Are seasonal clock changes included in overlap?', answer: 'Yes. Changing the date immediately recomputes each city’s IANA UTC offset so DST transitions update the overlap bars.' },
      { question: 'Should I check public holidays separately?', answer: 'Yes. Check each city’s clock page for country holiday context before finalizing major launches or quarterly planning sessions.' },
    ],
  },
  {
    slug: 'utc-offset-calculator',
    title: 'UTC Offset Calculator',
    description: 'Compare date-specific UTC offsets without confusing a temporary offset for a timezone.',
    purpose: 'offset',
    intro: 'Inspect participant-local times using IANA rules for the selected date rather than permanent offset assumptions.',
    guideHeading: 'Why a UTC offset is not a timezone',
    guideBody: 'UTC+01:00 describes only one instant on a calendar—London in summer, Paris in winter, and Lagos all year all share UTC+01:00 while following completely different transition rules. Named IANA zones prevent silent one-hour booking errors.',
    steps: [
      'Add the cities whose offsets you want to compare side by side.',
      'Pick a winter date and a summer date to verify whether either city observes DST.',
      'Use UTC only for logs, API timestamps, and unambiguous one-time events.',
      'Always store recurring calendar events under city/IANA zone identifiers.',
    ],
    mistakes: 'Hard-coding "EST = UTC-5" into spreadsheets or recurring invitations causes every summer call to land one hour off during EDT.',
    faqs: [
      { question: 'Is UTC identical to GMT?', answer: 'Their displayed clocks match, but UTC is the global atomic reference standard that never shifts for summer time, whereas GMT is also a civil zone used by the UK in winter.' },
      { question: 'Why do offsets change on different dates worldwide?', answer: 'Governments set their own DST transition Sundays independently, so US–Europe differences shift temporarily in March and late October.' },
      { question: 'Does this calculator support non-integer offsets?', answer: 'Yes. Fractional zones such as UTC+05:30 are handled directly using the runtime IANA timezone database.' },
    ],
  },
  {
    slug: 'timezone-difference-calculator',
    title: 'Timezone Difference Calculator',
    description: 'Calculate timezone differences and rank useful meeting windows across several locations.',
    purpose: 'difference',
    intro: 'Turn a timezone difference into a scheduling decision, including seasonal changes and sleep-friendly options.',
    guideHeading: 'Go beyond "how many hours apart?"',
    guideBody: 'Knowing Tokyo is 14 hours ahead of New York tells you the arithmetic, not whether 9:00 AM works for anyone. This workspace pairs live date-aware offsets with scored local-time cards so you can schedule immediately.',
    steps: [
      'Add two or more cities to compare across the same calendar date.',
      'Check the local day indicator to make sure nobody crosses midnight unexpectedly.',
      'Click any heatmap cell to inspect exact local times across all participants.',
      'Jump to a dedicated city-pair comparison page for travel context and holidays.',
    ],
    mistakes: 'Forgetting calendar-day rollover across the Pacific or International Date Line can book a Monday morning call onto Sunday afternoon or Tuesday morning.',
    faqs: [
      { question: 'Can I compare more than two time zones at once?', answer: 'Yes. Add up to eight participant cities to calculate differences and optimal overlap simultaneously.' },
      { question: 'How accurate are future-date comparisons?', answer: 'All calculations evaluate the chosen date against the IANA timezone database so scheduled DST shifts are reflected accurately.' },
      { question: 'Why do some abbreviations repeat across countries?', answer: 'Short labels like IST and CST belong to multiple unrelated zones worldwide. Always confirm the city name or UTC offset.' },
    ],
  },
  {
    slug: 'event-time-planner',
    title: 'International Event Time Planner',
    description: 'Choose a global event time, share it, and export localized calendar details for participants.',
    purpose: 'event',
    intro: 'Plan webinars, launches, classes, and live events around participant-local dates and times.',
    guideHeading: 'Maximize live attendance across global audiences',
    guideBody: 'Webinars, product launches, and online courses succeed when key regions catch the broadcast while awake. Balancing North American mornings with European afternoons usually reaches the largest simultaneous audience.',
    steps: [
      'Add your primary speaker and audience hubs (e.g., New York, London, Berlin, Singapore).',
      'Test a 60- or 90-minute slot covering Q&A so the event never runs past dinner or bedtime.',
      'Verify whether the event falls in a DST mismatch week before publishing registration pages.',
      'Share the localized link or downloadable ICS invite with attendees.',
    ],
    mistakes: 'Publishing a single label like "2 PM EST" confuses global registrants in summer (when Eastern Time is EDT) and forces everyone to do mental math.',
    faqs: [
      { question: 'What is the single highest-reach webinar hour globally?', answer: 'Between 13:00 and 15:00 UTC typically hits US East Coast morning, European afternoon, and early evening in parts of the Middle East and South Asia.' },
      { question: 'Can attendees add the event to Google Calendar?', answer: 'Yes. Clicking Google Calendar generates a UTC-anchored invite URL that each attendee’s calendar converts to local time.' },
      { question: 'Should we still offer recordings?', answer: 'Yes. Any global live event inevitably falls overnight for at least one region; recordings protect equity for absent time zones.' },
    ],
  },
  {
    slug: 'conference-planner',
    title: 'Global Conference Planner',
    description: 'Plan conference sessions across regions using fairness scores and overlap heatmaps.',
    purpose: 'conference',
    intro: 'Compare session windows for international speakers and audiences without hiding regional inconvenience.',
    guideHeading: 'Design multi-track schedules that respect every time zone',
    guideBody: 'Global virtual summits fail when every keynote favors headquarters. Splitting your agenda into regional blocks or rotating keynote hours ensures speakers in APAC, EMEA, and the Americas all present at peak energy.',
    steps: [
      'Plot your key speaker hubs alongside major ticket-buyer cities.',
      'Use green business blocks for live panels and workshops requiring high energy.',
      'Assign secondary regional encore blocks when total spread exceeds 10 hours.',
      'Export finalized keynote times to speaker calendar invites immediately.',
    ],
    mistakes: 'Packing 6 consecutive hours into one HQ workday guarantees burnout and low engagement for participants attending from Asia-Pacific or Australia.',
    faqs: [
      { question: 'How should we handle speakers spread across 12+ hours?', answer: 'Run two overlapping 3-hour waves (Americas/EMEA and EMEA/APAC) rather than one exhausting global marathon.' },
      { question: 'Does the planner support 120-minute keynotes or workshops?', answer: 'Yes. Choose 30, 60, 90, or 120 minutes to score full-session suitability.' },
      { question: 'Can we share the planned schedule with co-organizers?', answer: 'Yes. Copy the share URL or embed the interactive scheduler widget directly in your speaker portal.' },
    ],
  },
  {
    slug: 'shift-planner',
    title: 'Timezone Shift Planner',
    description: 'Compare global shift handoffs and identify coverage gaps across city-based working windows.',
    purpose: 'shift',
    intro: 'Use ranked half-hour slots to design handoffs and follow-the-sun coverage across regions.',
    guideHeading: 'Build clean follow-the-sun shift handoffs',
    guideBody: 'Support, SRE, and operations teams run smoothly when outgoing and incoming shifts share at least a 30- to 60-minute structured handoff window—eliminating dropped tickets and midnight escalation fatigue.',
    steps: [
      'Add each support or engineering hub (e.g., San Francisco, Dublin/London, Bangalore, Sydney).',
      'Spot the overlapping edges between neighboring hubs to anchor live handoff standups.',
      'Check for coverage gaps that expand by one hour during DST transition weeks.',
      'Document escalation procedures whenever a region observes a national holiday.',
    ],
    mistakes: 'Leaving zero overlap between shifts forces written handoffs with no chance for real-time clarification on active incidents.',
    faqs: [
      { question: 'How long should a shift handoff window be?', answer: 'Thirty minutes covers routine status checks, while 60 minutes gives engineering or customer support teams time to pair on open escalations.' },
      { question: 'Do DST changes create unexpected coverage gaps?', answer: 'Yes. When one hub shifts forward and another does not, a 60-minute overlap can silently collapse to zero for several weeks.' },
      { question: 'Can I save separate shift setups for different teams?', answer: 'Yes. Bookmark the generated share URL for each support rotation or squad.' },
    ],
  },
  {
    slug: 'call-scheduler',
    title: 'International Call Scheduler',
    description: 'Find a sleep-friendly time for calls across multiple cities and share the selected slot.',
    purpose: 'call',
    intro: 'Protect sleep hours while finding the fairest practical call time for every location.',
    guideHeading: 'Schedule cross-border calls without waking anyone up',
    guideBody: 'Whether you are dialing a client, supplier, or family member abroad, seeing every person’s local clock side by side prevents accidental 6:00 AM rings and midnight check-ins.',
    steps: [
      'Enter your city plus the destination city or cities for the call.',
      'Aim for green business blocks for professional calls, or amber awake blocks for personal catch-ups.',
      'Confirm the date if calling more than a week ahead around March, April, October, or November.',
      'Send the localized Google Calendar link so both sides see exact local time.',
    ],
    mistakes: 'Calling straight from memory without checking whether the destination observes DST often lands an hour early or late during transition months.',
    faqs: [
      { question: 'What do the green, amber, and gray heatmap colors mean?', answer: 'Green marks standard business hours, amber indicates reasonable awake hours outside office defaults, and gray flags likely sleep hours.' },
      { question: 'Can I schedule a quick 30-minute call?', answer: 'Yes. Switch Duration to 30 min to unlock narrower edge overlaps that do not fit a full hour.' },
      { question: 'Are phone calling codes available too?', answer: 'Yes. Open any city’s dedicated clock page to see its international dialing code, currency, and holidays.' },
    ],
  },
  {
    slug: 'freelancer-time-planner',
    title: 'Freelancer Client Time Planner',
    description: 'Plan client calls and delivery windows across freelancer and customer timezones.',
    purpose: 'freelancer',
    intro: 'Balance client business hours with sustainable working boundaries and clear calendar invitations.',
    guideHeading: 'Set healthy boundaries while serving global clients',
    guideBody: 'Freelancers and consultants frequently absorb late-night client requests without noticing the compounding fatigue. Comparing exact overlap shows clients your realistic availability while projecting reliability and clarity.',
    steps: [
      'Add your base city (or current nomad stop) and each active client hub.',
      'Identify 2–3 recurring weekly windows that stay comfortable for both sides.',
      'Share your scheduler URL in proposals or kickoff emails to agree on call hours early.',
      'Always anchor milestone deadlines to both date and city timezone.',
    ],
    mistakes: 'Quoting "End of day Friday" without naming whose timezone creates preventable late deliveries and friction with international stakeholders.',
    faqs: [
      { question: 'How can freelancers handle clients 8+ hours away?', answer: 'Batch live calls into one protected weekly slot and rely on short recorded Loom/video updates plus written specs for day-to-day progress.' },
      { question: 'Can I update my location when traveling as a digital nomad?', answer: 'Yes. Swap out your city in one click and re-copy the share URL to show your new overlap windows immediately.' },
      { question: 'Does the tool protect my evening hours?', answer: 'Yes. Quality scores penalize sleep disruption and visibly highlight when a slot leaves normal business hours.' },
    ],
  },
  {
    slug: 'world-holiday-calendar',
    title: 'World Holiday Calendar for Scheduling',
    description: 'Check country holidays alongside global meeting plans and avoid preventable scheduling conflicts.',
    purpose: 'holiday',
    intro: 'Use the scheduler with country holiday context from TimePilot city pages before confirming attendance.',
    guideHeading: 'Check holidays before trusting a green overlap bar',
    guideBody: 'A slot can score 95/100 on working hours and still land squarely on Golden Week, Diwali, Independence Day, or a bank holiday. Combining time-zone scoring with city-page holiday checks prevents empty meeting rooms.',
    steps: [
      'Find your best time-zone window using the interactive scheduler above.',
      'Open each participant’s TimePilot city clock page to inspect upcoming national public holidays.',
      'Shift kickoff meetings or launch dates when key decision-makers are on holiday.',
      'Confirm regional state holidays or religious observances not listed nationally.',
    ],
    mistakes: 'Scheduling quarterly reviews solely off UTC overlap ignores major non-working days across 42+ countries and hurts team morale.',
    faqs: [
      { question: 'Where does TimePilot source holiday data?', answer: 'City clock pages fetch live country public holidays for all 42 supported countries using the Nager.Date public holiday API.' },
      { question: 'Are regional state holidays always included?', answer: 'National holidays are listed first; some city/state-level observances may vary, so confirm locally for critical dates.' },
      { question: 'Why do weekends differ in some countries?', answer: 'Several Middle Eastern economies run Sunday–Thursday or Monday–Friday with Friday midday pauses, which city pages note explicitly.' },
    ],
  },
  {
    slug: 'dst-checker',
    title: 'Daylight Saving Time Meeting Checker',
    description: 'Check date-specific DST effects before scheduling recurring international meetings.',
    purpose: 'dst',
    intro: 'Compare a selected date and identify when seasonal clock policies change familiar meeting times.',
    guideHeading: 'Catch DST drift before it breaks recurring meetings',
    guideBody: 'Twice a year, recurring calls silently jump an hour for half the team because North America, Europe, Australia, Israel, and Egypt change clocks on different dates—while most of Asia and Africa never move clocks at all.',
    steps: [
      'Run your regular participant cities for today’s date.',
      'Change the meeting date to the week after March, April, October, or November transitions.',
      'Compare local times side by side to spot which participants shifted by one hour.',
      'Notify attendees a week early whether the series stays anchored to HQ or moves.',
    ],
    mistakes: 'Assuming "all Western countries switch clocks on the same Sunday" creates 2- to 3-week scheduling chaos every spring and fall.',
    faqs: [
      { question: 'Why does London to New York become 4 hours instead of 5?', answer: 'The US springs forward earlier in March (and falls back later in November) than the UK, temporarily narrowing the gap for a few weeks each spring and autumn.' },
      { question: 'Which major hubs never observe DST?', answer: 'Tokyo, Singapore, Hong Kong, Shanghai, Mumbai, Dubai, Bangkok, Seoul, Johannesburg, and Phoenix keep one UTC offset year-round.' },
      { question: 'Does Egypt observe DST?', answer: 'Yes. Egypt observes daylight saving time from the last Friday in April through the last Thursday in October.' },
    ],
  },
  {
    slug: 'time-api-playground',
    title: 'Time API Playground',
    description: 'Explore deterministic timezone calculations and share reproducible city/date scheduling inputs.',
    purpose: 'api',
    intro: 'Test IANA timezone behavior with human-readable scheduling results and reproducible URL state.',
    guideHeading: 'Test edge cases before shipping timezone logic',
    guideBody: 'Developers building calendars, booking flows, or analytics dashboards routinely get tripped up by DST transitions, half-hour offsets, and midnight rollovers. Use this playground to verify deterministic results across any city combination.',
    steps: [
      'Select cities covering edge cases: e.g., Mumbai (UTC+05:30), Phoenix (no DST), London (GMT/BST), and Sydney (Southern Hemisphere DST).',
      'Test transition dates such as the second Sunday in March and last Sunday in October.',
      'Compare calculated UTC slot timestamps against your application’s output.',
      'Copy the share URL to attach reproducible timezone test cases directly to bug tickets.',
    ],
    mistakes: 'Adding or subtracting fixed millisecond offsets (`+ 3600000 * hours`) ignores DST transition days and breaks calendar day calculations.',
    faqs: [
      { question: 'What database powers these calculations?', answer: 'Every calculation uses standard runtime `Intl.DateTimeFormat` backed by the official IANA Time Zone Database (no hard-coded offsets).' },
      { question: 'Can I embed the scheduler widget inside an internal docs page?', answer: 'Yes. Click Copy embed to generate a lazy-loaded iframe pointing at your chosen city list.' },
      { question: 'How are ambiguous or nonexistent DST wall times handled?', answer: 'Core helpers in TimePilot convert wall-clock components through two-pass UTC resolution and detect ambiguous/nonexistent local times cleanly.' },
    ],
  },
];

export function getSchedulingTool(slug: string) {
  return schedulingTools.find((tool) => tool.slug === slug);
}
