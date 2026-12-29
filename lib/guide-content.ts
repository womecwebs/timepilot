export interface GuideTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: GuideTable;
}

export interface GuideEntry {
  slug: string;
  title: string;
  description: string;
  category: string;
  readTime: string;
  dateModified: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  intro: string;
  keyTakeaways: string[];
  sections: GuideSection[];
  faqs: Array<{ question: string; answer: string }>;
  related: Array<{ href: string; label: string }>;
}

export const guides: GuideEntry[] = [
  {
    slug: 'utc-vs-gmt',
    title: 'UTC vs GMT: What Is the Difference?',
    description:
      'Understand UTC, GMT, offsets, IANA time zones, and which standard to use when scheduling international meetings or building software.',
    category: 'Standards',
    readTime: '6 min',
    dateModified: '2026-12-28',
    image: '/images/editorial/world-timezones.jpg',
    imageAlt: 'Earth horizon from space showing day turning into night across continents',
    imageCaption: 'Coordinated Universal Time anchors aviation, satellites, and global software to a single atomic reference.',
    intro:
      'UTC and GMT often display the exact same clock digits, yet they represent fundamentally different concepts. UTC is the modern atomic-clock global standard; GMT is both a historical solar reference and a civil time zone observed seasonally in the United Kingdom and parts of West Africa.',
    keyTakeaways: [
      'UTC never observes daylight saving time and serves as the baseline for computing, aviation, and global contracts.',
      'The UK uses GMT (UTC+0) in winter and switches to British Summer Time (BST, UTC+1) from late March through late October.',
      'A fixed offset like UTC-5 describes a single instant, whereas an IANA identifier like America/New_York tracks seasonal rules.',
    ],
    sections: [
      {
        heading: 'UTC is the modern global reference standard',
        paragraphs: [
          'Coordinated Universal Time (UTC) is maintained through a worldwide ensemble of atomic clocks coordinated by metrology institutes. Every country defines its official civil time as an offset ahead of or behind UTC—such as UTC+09:00 for Japan or UTC-05:00 for US Eastern Standard Time.',
          'Because UTC does not belong to any single country and never springs forward or falls back, engineers, pilots, financial clearing systems, and space agencies rely on it as an unambiguous universal timeline.',
        ],
      },
      {
        heading: 'GMT is a historical standard and civil time zone',
        paragraphs: [
          'Greenwich Mean Time originated at the Royal Observatory in Greenwich, London, based on mean solar noon along the Prime Meridian (0° longitude). For over a century, ships navigated oceans using GMT chronometers.',
          'Today, GMT remains the official winter civil clock of the United Kingdom and Ireland, as well as the year-round zone for countries like Iceland, Ghana, and Senegal. However, calling London time “GMT” in July causes a one-hour error because London actually runs on British Summer Time (UTC+01:00) during summer.',
        ],
        table: {
          caption: 'Quick comparison of UTC and GMT across everyday contexts',
          headers: ['Feature', 'UTC', 'GMT'],
          rows: [
            ['Nature', 'Global time standard', 'Historical solar standard & civil zone'],
            ['Timekeeping basis', 'Atomic clocks', 'Historically Earth solar rotation'],
            ['Daylight saving time', 'Never observes DST', 'UK switches to BST (UTC+1) in summer'],
            ['Recommended usage', 'APIs, logs, aviation, global invites', 'UK winter civil time references'],
          ],
        },
      },
      {
        heading: 'When to use UTC vs. a named IANA zone',
        paragraphs: [
          'Knowing which format to pick eliminates almost every scheduling bug in distributed teams and travel apps:',
        ],
        bullets: [
          'Use **UTC** (e.g., 2026-06-18T14:00:00Z) for timestamps, historical logs, global server maintenance windows, and one-off international launch announcements.',
          'Use a **named IANA timezone** (e.g., Europe/London or America/Chicago) for recurring meetings, local store hours, and future reminders that must track local clock changes automatically.',
          'Never store a fixed numeric offset like -05:00 as a substitute for a person’s home timezone.',
        ],
      },
      {
        heading: 'Practical example for international calls',
        paragraphs: [
          'Suppose a London client writes “Let’s meet at 15:00 GMT on July 10.” They almost certainly mean 15:00 local London time (15:00 BST, which is 14:00 UTC). If a colleague in New York converts 15:00 GMT strictly as 15:00 UTC, they dial in at 11:00 EDT—a full hour off from the client’s 10:00 EDT intent.',
          'Confirming both the city name and date inside a date-aware converter resolves the mismatch instantly before the call begins.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is UTC always equal to GMT?',
        answer:
          'Their displayed clock time agrees within less than one second, so for casual winter conversation they match. During summer, however, London operates on BST (UTC+1), making local London time one hour ahead of both UTC and GMT.',
      },
      {
        question: 'Does UTC ever observe Daylight Saving Time?',
        answer: 'No. UTC runs uniformly at zero offset every day of the year.',
      },
      {
        question: 'What does “Zulu time” mean in aviation?',
        answer:
          '“Zulu” (written as Z) is the phonetic alphabet designation for UTC+00:00 used by pilots, air traffic controllers, and military operations worldwide to avoid local clock confusion.',
      },
    ],
    related: [
      { href: '/time-converter', label: 'Date-aware time converter' },
      { href: '/guides/international-date-line', label: 'International Date Line' },
      { href: '/blog/world-time-zones-explained', label: 'World time zones explained' },
    ],
  },
  {
    slug: 'what-is-daylight-saving-time',
    title: 'What Is Daylight Saving Time?',
    description:
      'Learn why clocks move seasonally, where DST is used worldwide, how transition gaps break software, and how to schedule safely.',
    category: 'Seasonal Rules',
    readTime: '6 min',
    dateModified: '2026-12-28',
    image: '/images/editorial/dst-clocks.jpg',
    imageAlt: 'Classic illuminated European railway clock suspended inside a misty station hall',
    imageCaption: 'Seasonal clock switches shift local wall labels while UTC keeps advancing uniformly.',
    intro:
      'Daylight saving time (DST) is a seasonal civil-time policy that shifts local clocks—almost always by one hour forward in spring and one hour back in autumn—to extend evening daylight during warmer months.',
    keyTakeaways: [
      'DST changes the relationship between a city and UTC without pausing, skipping, or duplicating real elapsed time.',
      'Mismatched transition dates between North America, Europe, and Australia create multi-week offset shifts every year.',
      'Spring-forward jumps create nonexistent local wall times; fall-back rollbacks create ambiguous times that happen twice.',
    ],
    sections: [
      {
        heading: 'Why global schedules break twice a year',
        paragraphs: [
          'Countries do not change clocks on a single universal calendar. The United States and Canada start DST on the second Sunday in March and end on the first Sunday in November. The UK and European Union switch later in March (last Sunday) and earlier in October (last Sunday).',
          'During those mismatched gap weeks, familiar city differences shift silently: New York and London drop from 5 hours apart to 4 hours apart, catching recurring meetings and automated reminders off guard.',
        ],
        table: {
          caption: 'Major regional DST schedules',
          headers: ['Region', 'Starts (Forward +1h)', 'Ends (Back −1h)'],
          rows: [
            ['United States & Canada (most)', '2nd Sunday in March', '1st Sunday in November'],
            ['European Union & UK', 'Last Sunday in March', 'Last Sunday in October'],
            ['Australia (NSW, VIC, SA, TAS)', '1st Sunday in October', '1st Sunday in April'],
            ['Japan, India, Singapore, UAE', 'No DST observed', 'No DST observed'],
          ],
        },
      },
      {
        heading: 'Nonexistent and ambiguous local hours',
        paragraphs: [
          'When clocks jump straight from 01:59 to 03:00 on spring-forward Sunday, times like 02:30 never exist locally. Conversely, when clocks roll back from 02:00 to 01:00 in autumn, 01:30 occurs twice—first during daylight time and again an hour later during standard time.',
          'Any reliable scheduling tool must ask for both the calendar date and a named IANA zone so it can detect these edge cases instead of guessing a permanent offset.',
        ],
      },
      {
        heading: 'How to protect recurring events and software',
        paragraphs: [
          'Decide explicitly whether a recurring international call should stay anchored to one team’s local clock or remain fixed in UTC. For engineering jobs, billing cutoffs, and backups, schedule critical tasks on neutral UTC midday windows rather than overnight local hours.',
        ],
        bullets: [
          'Pin calendar invites to IANA zones such as Europe/Berlin rather than GMT+1.',
          'Post a one-week heads-up table ahead of March, October, and November switches.',
          'Verify connecting flights during overnight transition weekends.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does every country use Daylight Saving Time?',
        answer:
          'No. Less than half of the world’s countries observe DST. Regions near the equator experience consistent day lengths year-round and keep a single offset.',
      },
      {
        question: 'Is DST always a one-hour shift?',
        answer:
          'One hour is standard today, though historical wartime policies and rare regional rules (such as Lord Howe Island’s 30-minute shift in Australia) have used other increments.',
      },
      {
        question: 'Why does the Southern Hemisphere switch in opposite months?',
        answer:
          'Summer runs from roughly December to February in Australia, New Zealand, and Chile—so their daylight-saving period spans October through April.',
      },
    ],
    related: [
      { href: '/daylight-saving-time', label: 'DST status by city' },
      { href: '/guides/countries-without-daylight-saving-time', label: 'Countries without DST' },
      { href: '/blog/understanding-daylight-saving-time', label: 'Deep dive: DST worldwide' },
    ],
  },
  {
    slug: 'why-time-zones-exist',
    title: 'Why Do Time Zones Exist?',
    description:
      'A practical explanation of solar time, railway synchronization, political borders, and modern IANA timezone rules.',
    category: 'Foundations',
    readTime: '5 min',
    dateModified: '2026-12-28',
    image: '/images/editorial/world-timezones.jpg',
    imageAlt: 'High-altitude view of Earth lit by golden city networks beneath a glowing horizon',
    imageCaption: 'Standard time zones allowed distant cities to share coordinated schedules across continents.',
    intro:
      'Time zones allow wide regions to share one practical civil clock even though solar noon happens minutes apart between neighboring towns as Earth rotates.',
    keyTakeaways: [
      'Before railways and telegraphs, each town kept its own local solar noon based on the position of the sun.',
      'Ideal 15° longitude stripes are bent heavily by national borders, trade ties, and government policy.',
      'Modern software represents each timezone as a named rule set containing both current and historical changes.',
    ],
    sections: [
      {
        heading: 'From local sundials to railway standard time',
        paragraphs: [
          'In the early 19th century, travelers carried pocket watches set to whichever city they had left. As steam trains accelerated and telegraph lines connected distant hubs instantaneously, keeping hundreds of conflicting town clocks led to missed transfers and serious single-track safety hazards.',
          'North American and European railways pioneered synchronized regional zones in the 1880s, culminating in the 1884 International Meridian Conference establishing Greenwich as 0° longitude.',
        ],
      },
      {
        heading: 'Why zones never form straight vertical lines',
        paragraphs: [
          'Splitting a bustling city or narrow country along a strict 15° geometric meridian would force commuters to change watches crossing town. Governments draw timezone boundaries to match national borders, provincial lines, and trading partners.',
          'China spans five solar bands on one single zone (UTC+08:00), while Spain keeps Central European Time (UTC+01:00/+02:00) despite sitting geographically west of Greenwich.',
        ],
      },
      {
        heading: 'A timezone is a rule set, not a single number',
        paragraphs: [
          'A numeric offset like +05:30 or −04:00 only tells you how far one clock differs from UTC at one instant. A timezone identifier—such as America/Toronto or Europe/Paris—records decades of historical changes, DST calendars, and legal updates maintained globally inside the IANA Time Zone Database.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why are there more than 24 UTC offsets?',
        answer:
          'Half-hour and quarter-hour zones, plus Pacific island territories extending to UTC+14:00, create 38 distinct UTC offsets across the globe.',
      },
      {
        question: 'Who decides a country’s official time zone?',
        answer:
          'National or regional governments set civil-time legislation; open registries like IANA document and distribute those rules for computers and phones.',
      },
    ],
    related: [
      { href: '/guides/how-time-zones-change', label: 'How time zones change' },
      { href: '/guides/countries-with-multiple-timezones', label: 'Countries with multiple zones' },
      { href: '/blog/world-time-zones-explained', label: 'Full guide to world time zones' },
    ],
  },
  {
    slug: 'countries-with-multiple-timezones',
    title: 'Countries With Multiple Time Zones',
    description:
      'Why geographically wide nations and countries with overseas territories span multiple zones—and why city names beat country names.',
    category: 'Geography',
    readTime: '6 min',
    dateModified: '2026-12-28',
    image: '/images/editorial/remote-team.jpg',
    imageAlt: 'Modern workspace overlooking a vast metropolitan twilight skyline',
    imageCaption: 'Always ask for a specific city or IANA zone—never “US time” or “Australian time.”',
    intro:
      'A country name alone rarely identifies a unique clock. Large continental nations, island archipelagos, and countries with overseas territories routinely operate across several simultaneous time zones.',
    keyTakeaways: [
      'The US, Canada, Russia, Australia, Brazil, Mexico, and Indonesia all span multiple mainland time zones.',
      'Including overseas territories, France spans 12 time zones—more than any other nation.',
      'Even within a single state or province, DST exceptions like Arizona and Queensland create internal offsets.',
    ],
    sections: [
      {
        heading: 'Major countries spanning multiple zones',
        paragraphs: [
          'Countries stretching thousands of kilometers east to west adopt multiple zones so dawn and dusk align comfortably with normal work and school hours across every region.',
        ],
        table: {
          caption: 'Selected countries and their time-zone span',
          headers: ['Country', 'Approximate Zones', 'Notable Detail'],
          rows: [
            ['France (incl. territories)', '12', 'Spans Pacific, Caribbean, Indian Ocean & Europe'],
            ['Russia', '11', 'Largest continuous mainland zone count'],
            ['United States (incl. territories)', '11 (6 core states)', 'Arizona (except Navajo Nation) & Hawaii skip DST'],
            ['Canada', '6', 'Newfoundland uses UTC−3:30 / −2:30'],
            ['Australia', '3 mainland (+territories)', 'South Australia uses UTC+9:30 / +10:30'],
            ['Brazil', '4', 'Amazon & western states sit west of Brasília'],
          ],
        },
      },
      {
        heading: 'Why city names outperform country labels',
        paragraphs: [
          'Writing “let’s meet at 10 AM US time” or “deliver by Friday Australian time” forces recipients to guess across a three-hour spread. Specifying a hub city—Seattle, Denver, Chicago, Miami, Perth, Adelaide, or Sydney—immediately narrows the clock accurately.',
        ],
      },
      {
        heading: 'Operational checklist for global teams',
        paragraphs: [
          'Maintain a lightweight team directory recording each member’s city, IANA zone, normal working window, and local weekend. That single table prevents nearly every accidental early-morning ping and missed deadline.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Which country has the most time zones?',
        answer:
          'Including overseas departments and territories, France leads with 12 time zones. Counting only contiguous mainland territory, Russia leads with 11.',
      },
      {
        question: 'Can a single US state or Canadian province have two time zones?',
        answer:
          'Yes. States like Texas, Florida, Indiana, Kentucky, and Michigan—and provinces like Ontario and British Columbia—are split across two distinct zones.',
      },
    ],
    related: [
      { href: '/team-timezone-planner', label: 'Team timezone planner' },
      { href: '/clock', label: 'World clock by city' },
      { href: '/guides/utc-vs-gmt', label: 'UTC vs GMT' },
    ],
  },
  {
    slug: 'countries-without-daylight-saving-time',
    title: 'Countries Without Daylight Saving Time',
    description:
      'Why most countries keep one constant UTC offset year-round—and why their time difference relative to DST regions still changes.',
    category: 'Seasonal Rules',
    readTime: '5 min',
    dateModified: '2026-12-28',
    image: '/images/editorial/dst-clocks.jpg',
    imageAlt: 'Classic railway clock bathed in morning sunlight inside an arched glass hall',
    imageCaption: 'Staying on one constant offset does not prevent your gap with New York or London from shifting twice a year.',
    intro:
      'More than half of the world’s countries keep a single UTC offset all year. Equatorial nations see little seasonal variation in daylight length, while several major economies abandoned earlier DST experiments to avoid twice-yearly disruption.',
    keyTakeaways: [
      'Japan, India, China, Singapore, South Korea, and the UAE stay on one fixed offset year-round.',
      'Even if your country ignores DST, your gap relative to Europe or North America changes every spring and autumn.',
      'Always verify future meeting dates rather than copying last winter’s offset.',
    ],
    sections: [
      {
        heading: 'Stable local clock does not mean stable gap',
        paragraphs: [
          'Consider a weekly call between Tokyo (constant UTC+09:00) and New York (UTC−05:00 in winter, UTC−04:00 in summer). Although Japan never adjusts a single clock, Tokyo shifts between being 14 hours ahead in January and 13 hours ahead in July purely because New York springs forward.',
          'The same surprise hits Dubai ↔ London, Singapore ↔ Berlin, and Mumbai ↔ Toronto every March and October.',
        ],
      },
      {
        heading: 'Major regions maintaining permanent offsets',
        paragraphs: [
          'Across Asia, the Middle East, and Sub-Saharan Africa, fixed standard time is overwhelmingly the norm:',
        ],
        bullets: [
          '**East & South Asia**: Japan, China, India, Singapore, South Korea, Thailand, Vietnam, Indonesia, Philippines.',
          '**Middle East**: United Arab Emirates, Saudi Arabia, Qatar, Oman, Bahrain, Kuwait.',
          '**Africa**: South Africa, Kenya, Nigeria, Ghana, Tanzania, Ethiopia.',
          '**Exceptions within DST nations**: Arizona (most), Hawaii, Saskatchewan, Queensland, Western Australia.',
        ],
      },
      {
        heading: 'How to communicate recurring calls clearly',
        paragraphs: [
          'When scheduling across a DST and non-DST hub, state explicitly which city anchors the local clock. Warn teammates a week before spring and autumn transitions so nobody gets caught waiting on an empty video link.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Does India observe Daylight Saving Time?',
        answer: 'No. India keeps Indian Standard Time (UTC+05:30) year-round.',
      },
      {
        question: 'Does Japan observe Daylight Saving Time?',
        answer: 'No. Japan stays on Japan Standard Time (UTC+09:00) throughout the year.',
      },
      {
        question: 'Does Dubai change clocks?',
        answer: 'No. The United Arab Emirates uses Gulf Standard Time (UTC+04:00) permanently.',
      },
    ],
    related: [
      { href: '/guides/why-india-is-utc-530', label: 'Why India is UTC+5:30' },
      { href: '/daylight-saving-time', label: 'Check city DST status' },
      { href: '/time-difference', label: 'Compare city pairs' },
    ],
  },
  {
    slug: 'why-nepal-is-utc-545',
    title: 'Why Is Nepal UTC+5:45?',
    description:
      'Learn why Nepal Standard Time uses a rare 45-minute offset, how it compares with India and UTC, and how to schedule accurately.',
    category: 'Offsets',
    readTime: '5 min',
    dateModified: '2026-12-28',
    image: '/images/editorial/global-meetings.jpg',
    imageAlt: 'Executive planning room overlooking city lights at dusk',
    imageCaption: 'Quarter-hour offsets require exact minute math so scheduling tools never drop 15 or 45 minutes.',
    intro:
      'Nepal Standard Time is UTC+05:45—fifteen minutes ahead of neighboring India and one of the rarest civil-time offsets on Earth. Adopted in 1986, the quarter-hour mark reflects the longitude of Mount Gaurishankar near Kathmandu.',
    keyTakeaways: [
      'Nepal chose UTC+05:45 to anchor solar noon closely to 12:00 across the country and maintain a distinct national standard.',
      'Many whole-hour converters silently round away the 45 minutes—always use Asia/Kathmandu.',
      'Nepal keeps UTC+05:45 year-round with no daylight saving time.',
    ],
    sections: [
      {
        heading: 'The geography behind the extra 45 minutes',
        paragraphs: [
          'Kathmandu sits near 85.3° east longitude, which corresponds to roughly 5 hours 41 minutes ahead of Greenwich mean solar time. Before 1986, Nepal used UTC+05:40 based on Kathmandu’s meridian, and earlier matched India’s UTC+05:30.',
          'Switching to UTC+05:45 anchored official time to the 86°15′ E meridian passing near Mount Gaurishankar—giving Nepal a neat 15-minute increment aligned closely with solar reality.',
        ],
      },
      {
        heading: 'Why naive scheduling tools break on Nepal',
        paragraphs: [
          'Spreadsheets and basic booking forms built exclusively on whole-hour UTC offsets cannot represent :45 minute boundaries cleanly, causing meetings, flight pickups, and server alerts to land 15 or 45 minutes early or late.',
        ],
        table: {
          caption: 'Quick conversion examples from Kathmandu (UTC+05:45)',
          headers: ['Kathmandu', 'UTC', 'Mumbai (IST)', 'London (Winter GMT)'],
          rows: [
            ['09:00', '03:15', '08:45', '03:15'],
            ['12:00', '06:15', '11:45', '06:15'],
            ['17:00', '11:15', '16:45', '11:15'],
          ],
        },
      },
      {
        heading: 'Always use Asia/Kathmandu in software',
        paragraphs: [
          'Pass the IANA identifier Asia/Kathmandu rather than hardcoding decimal hours or rounding to +6. Named identifiers preserve exact minute precision across calendars, APIs, and historical logs.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is Nepal the only UTC+X:45 time zone?',
        answer:
          'Nepal is the best-known national example. New Zealand’s Chatham Islands also use a 45-minute offset (UTC+12:45 standard / UTC+13:45 daylight).',
      },
      {
        question: 'Does Nepal observe Daylight Saving Time?',
        answer: 'No. Nepal Standard Time stays fixed at UTC+05:45 throughout the year.',
      },
    ],
    related: [
      { href: '/time-converter', label: 'Convert Nepal time' },
      { href: '/guides/why-india-is-utc-530', label: 'India’s half-hour offset' },
      { href: '/blog/scheduling-meetings-across-zones', label: 'Schedule across half-hour zones' },
    ],
  },
  {
    slug: 'why-india-is-utc-530',
    title: 'Why Is India UTC+5:30?',
    description:
      'Understand Indian Standard Time, why one half-hour offset covers the entire country, and how to avoid IST abbreviation confusion.',
    category: 'Offsets',
    readTime: '6 min',
    dateModified: '2026-12-28',
    image: '/images/editorial/global-meetings.jpg',
    imageAlt: 'Sleek walnut table inside a dark glass executive room overlooking skyscrapers at dusk',
    imageCaption: 'Over 1.4 billion people coordinate daily life on UTC+05:30—making half-hour grids essential for global teams.',
    intro:
      'India uses one unified national time zone—Indian Standard Time (IST) at UTC+05:30—balancing convenience across railways, broadcasting, finance, and government with a central meridian near Prayagraj (Allahabad).',
    keyTakeaways: [
      'India stretches roughly 30° of longitude (nearly two solar hours wide) yet keeps a single national zone for unity.',
      'The abbreviation “IST” collides globally with Irish Standard Time and Israel Standard Time—always write Asia/Kolkata.',
      'Use 30-minute increments when scheduling calls between India, Europe, and North America.',
    ],
    sections: [
      {
        heading: 'One unifying clock across a vast nation',
        paragraphs: [
          'The meridian 82.5° east longitude sits almost precisely halfway between Gujarat in the west and Arunachal Pradesh in the east. Multiplying 82.5° by 4 minutes per degree yields 330 minutes—exactly **5 hours and 30 minutes** ahead of UTC.',
          'Operating a single national offset eliminates mid-country railway clock changes, keeps financial exchanges synchronized, and simplifies nationwide broadcasting and exams.',
        ],
      },
      {
        heading: 'Why “IST” causes international mix-ups',
        paragraphs: [
          'In cross-border emails, IST can represent three completely different zones: India Standard Time (UTC+05:30), Irish Standard Time (UTC+01:00 in summer), or Israel Standard Time (UTC+02:00/+03:00). Spelling out “India Standard Time,” a city name (Mumbai, Bengaluru, Delhi), or the IANA zone Asia/Kolkata removes every chance of error.',
        ],
      },
      {
        heading: 'Scheduling cleanly with global hubs',
        paragraphs: [
          'Remember that India never observes DST, so its offset relative to London and New York narrows by one hour during Northern Hemisphere summer.',
        ],
        table: {
          caption: 'Best common meeting windows with Bengaluru / Mumbai',
          headers: ['Partner City', 'Winter Gap', 'Summer Gap', 'Practical Sweet Spot'],
          rows: [
            ['London', '5.5 hours', '4.5 hours', '09:00–12:00 LDN / 13:30–17:30 IST'],
            ['New York', '10.5 hours', '9.5 hours', '08:00–09:30 NY / 17:30–20:00 IST'],
            ['Dubai', '1.5 hours', '1.5 hours', '09:00–16:30 DXB / 10:30–18:00 IST'],
            ['Singapore', '2.5 hours ahead', '2.5 hours ahead', '09:30–15:30 IST / 12:00–18:00 SGT'],
          ],
        },
      },
    ],
    faqs: [
      {
        question: 'Does India have more than one official time zone?',
        answer:
          'No. Although informal workplace rhythms differ slightly in northeastern states, India maintains one official civil time zone nationwide.',
      },
      {
        question: 'Does India observe Daylight Saving Time?',
        answer: 'No. India stays on UTC+05:30 every day of the year.',
      },
    ],
    related: [
      { href: '/clock/mumbai', label: 'Current time in Mumbai' },
      { href: '/guides/why-nepal-is-utc-545', label: 'Nepal’s quarter-hour offset' },
      { href: '/meeting-planner', label: 'Global meeting planner' },
    ],
  },
  {
    slug: 'international-date-line',
    title: 'The International Date Line Explained',
    description:
      'Understand why the calendar flips near 180° longitude, why the line zigzags around islands, and how Pacific flights shift dates.',
    category: 'Geography',
    readTime: '6 min',
    dateModified: '2026-12-28',
    image: '/images/editorial/world-timezones.jpg',
    imageAlt: 'Curved twilight boundary of Earth seen from high orbit with glowing city lights',
    imageCaption: 'Crossing the Pacific switches calendar labels without adding or erasing real elapsed travel time.',
    intro:
      'The International Date Line is the imaginary boundary—running largely through the open Pacific near 180° longitude—where the civil calendar date jumps forward or back by one full day.',
    keyTakeaways: [
      'Flying west across the line advances the calendar +1 day; flying east moves it −1 day.',
      'No real hours disappear—your elapsed flight time stays completely continuous.',
      'The line bends sharply around Kiribati, Samoa, Russia, and Alaska so countries stay united on the same weekday.',
    ],
    sections: [
      {
        heading: 'How crossing direction changes your calendar',
        paragraphs: [
          'As you travel around the globe keeping up with local time zones, you gain or lose an hour every 15°. Without a reset boundary opposite Greenwich, travelers completing a full loop would arrive home on the wrong day of the week.',
          'Flying **west** (e.g., San Francisco to Tokyo): crossing the Date Line adds one calendar day (Tuesday afternoon becomes Wednesday afternoon). Flying **east** (e.g., Tokyo to Los Angeles): crossing back subtracts one calendar day, allowing you to land locally earlier than your departure timestamp.',
        ],
      },
      {
        heading: 'Why the line bends around island nations',
        paragraphs: [
          'Rather than following a ruler-straight line down 180°, the boundary zigzags eastward to keep Russia’s Chukotka Peninsula unified and to place Kiribati’s Line Islands (UTC+14:00) on the same day as its capital. Samoa famously jumped west across the line in 2011—skipping Friday, December 30—to align its business week with Australia and New Zealand instead of Hawaii.',
        ],
      },
      {
        heading: 'Safe travel and booking habits across the Pacific',
        paragraphs: [
          'Always verify hotel check-in nights carefully after trans-Pacific flights, especially if arriving early morning the day after departure. Include full weekdays, dates, and city labels inside calendar invites linking the US West Coast, Japan, Australia, and New Zealand.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is the International Date Line strictly at 180° longitude?',
        answer:
          'No. It bends noticeably east and west around sovereign territories and island chains so communities do not get split across two weekdays.',
      },
      {
        question: 'Do you permanently lose a day flying from the US to Asia?',
        answer:
          'No elapsed time is lost; only the printed calendar date shifts forward. Flying back eastward shifts it right back.',
      },
    ],
    related: [
      { href: '/arrival-time-calculator', label: 'Arrival time calculator' },
      { href: '/time-converter', label: 'Date-aware converter' },
      { href: '/guides/how-airlines-handle-time-zones', label: 'How airlines handle time zones' },
    ],
  },
  {
    slug: 'how-time-zones-change',
    title: 'How and Why Time Zones Change',
    description:
      'Learn why governments alter offsets or DST policies, how IANA updates reach your phone, and how teams protect long-term schedules.',
    category: 'Foundations',
    readTime: '5 min',
    dateModified: '2026-12-28',
    image: '/images/editorial/digital-nomad.jpg',
    imageAlt: 'Remote traveler checking schedules on a laptop overlooking sunlit coastal hills',
    imageCaption: 'Civil time rules evolve with policy—maintained timezone databases keep devices aligned automatically.',
    intro:
      'Time zones are public policy, not permanent laws of physics. Governments periodically change base offsets, move DST transition dates, or abolish seasonal clock shifts altogether—sometimes on very short notice.',
    keyTakeaways: [
      'Countries modify offsets to align with trading partners, simplify commerce, save energy, or respond to public opinion.',
      'The IANA Time Zone Database tracks rule updates worldwide and distributes them to operating systems and apps.',
      'Storing named zones rather than hardcoded offsets protects future events whenever legislation shifts.',
    ],
    sections: [
      {
        heading: 'Why policy updates can arrive quickly',
        paragraphs: [
          'Over the last two decades, governments across Russia, Turkey, Mexico, Brazil, Egypt, and Samoa have enacted significant offset or DST reforms. When announcements arrive only weeks before a scheduled transition, outdated servers, embedded devices, and older phones briefly disagree on the local hour.',
        ],
      },
      {
        heading: 'How the IANA Time Zone Database responds',
        paragraphs: [
          'Volunteer maintainers coordinate with official government decrees worldwide to publish updated tzdata releases containing historical and active civil-time rules. Operating systems, cloud runtimes, and browsers pull those updates regularly so named zones like Europe/Istanbul or America/Mexico_City stay exact without editing saved appointments.',
        ],
      },
      {
        heading: 'Practical safeguards for global organizations',
        paragraphs: [
          'Keep operating systems and servers patched routinely, save recurring events with original named timezone IDs, and re-confirm future international travel or launches whenever a destination announces civil-time legislation.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Can a country change its UTC offset permanently?',
        answer:
          'Yes. For example, Turkey moved to permanent UTC+03:00 in 2016, and Samoa shifted a full 24 hours across the Date Line in 2011.',
      },
      {
        question: 'Will existing calendar invites adjust automatically?',
        answer:
          'Invites saved with a named IANA zone adjust automatically once both organizer and attendee devices install the updated timezone database.',
      },
    ],
    related: [
      { href: '/methodology', label: 'TimePilot methodology' },
      { href: '/guides/what-is-daylight-saving-time', label: 'DST explained' },
      { href: '/daylight-saving-time', label: 'DST checker' },
    ],
  },
  {
    slug: 'how-airlines-handle-time-zones',
    title: 'How Airlines Handle Time Zones',
    description:
      'Understand local airport departure and arrival clocks, UTC flight operations, IATA airport codes, and safe itinerary planning.',
    category: 'Travel',
    readTime: '6 min',
    dateModified: '2026-12-28',
    image: '/images/editorial/jet-lag-cabin.jpg',
    imageAlt: 'Aircraft wing glowing above clouds at sunrise seen through a cabin window',
    imageCaption: 'Passenger tickets show local terminal clocks while air traffic control runs entirely on UTC.',
    intro:
      'Airline tickets display every departure and arrival time in the local civil clock of that specific airport. Behind the scenes, aviation operations rely on Coordinated Universal Time (UTC) to coordinate flight plans, runways, and global safety systems cleanly.',
    keyTakeaways: [
      'Never subtract displayed clock numbers on a ticket to guess flight duration—convert both instants to UTC first.',
      'A flight crossing the Date Line or traveling west can land locally earlier than its takeoff label.',
      'Always confirm IATA airport codes, terminals, and midnight connection dates directly on the airline itinerary.',
    ],
    sections: [
      {
        heading: 'Why tickets show local civil time',
        paragraphs: [
          'Travelers plan ground transfers, check-in deadlines, and hotel arrivals relative to the sun outside each terminal. Printing local departure and arrival times eliminates mental conversion during stressful airport mornings—even though it makes a 10-hour westward flight look deceptively short on paper.',
        ],
      },
      {
        heading: 'How operations run safely on UTC',
        paragraphs: [
          'In the cockpit and inside air traffic control towers worldwide, flight plans, weather forecasts, maintenance logs, and slot assignments all use UTC (“Zulu” time). That eliminates spring-forward gaps, fall-back duplicates, and midnight border confusion across multi-country routes.',
        ],
      },
      {
        heading: 'Practical itinerary checklist before you fly',
        paragraphs: [
          'Use these quick checks whenever booking complex multi-leg or overnight itineraries:',
        ],
        bullets: [
          'Verify exact **IATA airport codes** (e.g., LHR vs. LGW in London, or NRT vs. HND in Tokyo).',
          'Watch carefully for **+1** or **+2** date superscripts on long-haul arrival lines.',
          'Add generous buffer on connections spanning midnight or DST switch weekends.',
          'Always treat the airline’s live flight status as the final authority for gate changes and delays.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Why does my arrival time look earlier than my departure time?',
        answer:
          'When flying westward faster than the local zone offset shifts (for example, Tokyo to Los Angeles or London to New York), local destination clocks sit hours behind your origin—making arrival look earlier even after a long flight.',
      },
      {
        question: 'Are boarding times also in local airport time?',
        answer: 'Yes. Check-in cutoffs, boarding gates, and departure boards always display local terminal time.',
      },
    ],
    related: [
      { href: '/arrival-time-calculator', label: 'Estimate arrival time' },
      { href: '/jet-lag-calculator', label: 'Jet lag calculator' },
      { href: '/blog/how-to-beat-jet-lag-guide', label: 'Complete jet lag recovery guide' },
    ],
  },
  {
    slug: 'us-vs-europe-dst-mismatch-2027',
    title: 'US vs Europe Clock Change 2027: Exact DST Mismatch Weeks',
    description:
      'Track every 2027 spring and autumn week when North America and Europe change clocks on different Sundays—plus London–New York offset shifts and .ics reminders.',
    category: 'Seasonal Rules',
    readTime: '7 min',
    dateModified: '2026-12-29',
    image: '/images/dashboard/dst-2027-cover.jpg',
    imageAlt: 'Twin mechanical clockwork bezels emerging from silver twilight mist',
    imageCaption: 'Twice every year, mismatched DST calendars quietly shift transatlantic meeting times by one hour.',
    intro:
      'In 2027, the United States and Europe change their clocks on different Sundays in both March and October. During those mismatch windows, New York and London sit 4 hours apart instead of the usual 5—breaking recurring invites for millions of remote workers unless anchored properly.',
    keyTakeaways: [
      'US spring-forward starts Sunday, March 14, 2027; UK & EU follow two weeks later on Sunday, March 28, 2027.',
      'UK & EU fall back Sunday, October 31, 2027; the US falls back one week later on Sunday, November 7, 2027.',
      'Use our DST Mismatch Radar to generate one-click .ics warning events for every recurring transatlantic call.',
    ],
    sections: [
      {
        heading: '2027 exact transatlantic DST transition dates',
        paragraphs: [
          'Bookmark these dates ahead of Q1 and Q4 planning cycles so sprint ceremonies, webinars, and executive syncs never slip unexpectedly:',
        ],
        table: {
          caption: 'Official 2027 US vs UK/EU Daylight Saving Time mismatch windows',
          headers: ['Window', 'Dates (2027)', 'New York ↔ London Gap', 'Who Shifted?'],
          rows: [
            ['Normal Winter', 'Jan 1 – Mar 13', '5 hours', 'Both on standard time (EST / GMT)'],
            ['Spring Mismatch (2 wks)', 'Mar 14 – Mar 27', '4 hours', 'US moved to EDT; UK still on GMT'],
            ['Normal Summer', 'Mar 28 – Oct 30', '5 hours', 'Both on daylight time (EDT / BST)'],
            ['Autumn Mismatch (1 wk)', 'Oct 31 – Nov 6', '4 hours', 'UK moved to GMT; US still on EDT'],
            ['Normal Winter', 'Nov 7 – Dec 31', '5 hours', 'Both back on standard time (EST / GMT)'],
          ],
        },
      },
      {
        heading: 'How to fix recurring calendar invites before March 14',
        paragraphs: [
          'Whenever one side anchors a meeting to 09:00 America/New_York and attendees in Europe expect 14:00 Europe/London, the European attendees suddenly see 13:00 on their calendar for two full weeks in March. Conversely, a UTC-anchored meeting shifts local time for both regions.',
        ],
        bullets: [
          'Agree in advance which hub owns the anchor clock (usually the larger team or external customer).',
          'Add a single warning note to Slack or your team handoff feed inside the TimePilot Dashboard.',
          'Check flights connecting through Heathrow, Frankfurt, or JFK on transition weekends—layover durations stay constant in UTC, not wall-clock labels.',
        ],
      },
      {
        heading: 'Regions that stay completely unchanged',
        paragraphs: [
          'Cities in Asia (Tokyo, Singapore, Mumbai, Manila, Seoul), the Middle East (Dubai, Doha), and most of Africa do not observe DST. Calls between Singapore and London shift by 1 hour for half the year purely because London moves.',
        ],
      },
    ],
    faqs: [
      {
        question: 'When is New York 4 hours behind London in 2027?',
        answer:
          'From March 14 to March 27, 2027 (2 weeks in spring) and from October 31 to November 6, 2027 (1 week in autumn).',
      },
      {
        question: 'Why does the US switch clocks earlier than Europe?',
        answer:
          'Since 2007, US federal law starts DST on the second Sunday of March and ends on the first Sunday of November, whereas EU and UK rules keep the last Sundays of March and October.',
      },
      {
        question: 'How do I prevent Discord or Slack reminders from showing the wrong hour?',
        answer:
          'Generate dynamic Discord tags like <t:UNIX:F> or copy date-aware snippets from our 24h Time Scrubber so every participant automatically sees their exact local hour.',
      },
    ],
    related: [
      { href: '/tools/dst-mismatch-radar', label: 'Interactive DST Mismatch Radar' },
      { href: '/team-timezone-planner', label: 'Team Timezone Planner' },
      { href: '/tools/discord-timestamp-generator', label: 'Discord Timestamp Generator' },
    ],
  },
];

export function getGuide(slug: string): GuideEntry | undefined {
  return guides.find((guide) => guide.slug === slug);
}

export function getRelatedGuides(currentSlug: string, count = 3): GuideEntry[] {
  const current = getGuide(currentSlug);
  const others = guides.filter((g) => g.slug !== currentSlug);
  if (!current) return others.slice(0, count);
  const sameCategory = others.filter((g) => g.category === current.category);
  const rest = others.filter((g) => g.category !== current.category);
  return [...sameCategory, ...rest].slice(0, count);
}
