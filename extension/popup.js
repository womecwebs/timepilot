const STORAGE_KEY = 'timepilot_ext_pinned_cities_v1';
const DEFAULT_PINS = ['new-york', 'london', 'tokyo'];

const CATALOG = [
  { slug: 'new-york', name: 'New York', tz: 'America/New_York' },
  { slug: 'los-angeles', name: 'Los Angeles', tz: 'America/Los_Angeles' },
  { slug: 'chicago', name: 'Chicago', tz: 'America/Chicago' },
  { slug: 'toronto', name: 'Toronto', tz: 'America/Toronto' },
  { slug: 'sao-paulo', name: 'São Paulo', tz: 'America/Sao_Paulo' },
  { slug: 'london', name: 'London', tz: 'Europe/London' },
  { slug: 'paris', name: 'Paris', tz: 'Europe/Paris' },
  { slug: 'berlin', name: 'Berlin', tz: 'Europe/Berlin' },
  { slug: 'cairo', name: 'Cairo', tz: 'Africa/Cairo' },
  { slug: 'dubai', name: 'Dubai', tz: 'Asia/Dubai' },
  { slug: 'mumbai', name: 'Mumbai', tz: 'Asia/Kolkata' },
  { slug: 'singapore', name: 'Singapore', tz: 'Asia/Singapore' },
  { slug: 'manila', name: 'Manila', tz: 'Asia/Manila' },
  { slug: 'tokyo', name: 'Tokyo', tz: 'Asia/Tokyo' },
  { slug: 'seoul', name: 'Seoul', tz: 'Asia/Seoul' },
  { slug: 'sydney', name: 'Sydney', tz: 'Australia/Sydney' },
  { slug: 'auckland', name: 'Auckland', tz: 'Pacific/Auckland' },
  { slug: 'utc', name: 'UTC', tz: 'UTC' },
];

const BY_SLUG = new Map(CATALOG.map((city) => [city.slug, city]));

let pinnedSlugs = [...DEFAULT_PINS];
let offsetHours = 0;

function loadPins(callback) {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get([STORAGE_KEY], (result) => {
      const saved = result[STORAGE_KEY];
      if (Array.isArray(saved) && saved.length > 0) {
        pinnedSlugs = saved.filter((slug) => BY_SLUG.has(slug)).slice(0, 6);
      }
      if (pinnedSlugs.length === 0) pinnedSlugs = [...DEFAULT_PINS];
      callback();
    });
    return;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        pinnedSlugs = parsed.filter((slug) => BY_SLUG.has(slug)).slice(0, 6);
      }
    }
  } catch {
    pinnedSlugs = [...DEFAULT_PINS];
  }
  callback();
}

function savePins() {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.set({ [STORAGE_KEY]: pinnedSlugs });
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pinnedSlugs));
  } catch {
    // Ignore storage quota errors in private mode.
  }
}

function getEffectiveDate() {
  return new Date(Date.now() + offsetHours * 3600000);
}

function getLocalHour(date, tz) {
  const hourStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    hour12: false,
  }).format(date);
  return Number(hourStr) % 24;
}

function renderCityOptions() {
  const select = document.getElementById('city-select');
  select.textContent = '';

  const available = CATALOG.filter((city) => !pinnedSlugs.includes(city.slug));
  available.forEach((city) => {
    const opt = document.createElement('option');
    opt.value = city.slug;
    opt.textContent = city.name;
    select.appendChild(opt);
  });

  const addBtn = document.getElementById('add-city');
  addBtn.disabled = available.length === 0 || pinnedSlugs.length >= 6;
}

function renderClocks() {
  const list = document.getElementById('clock-list');
  const scrubLabel = document.getElementById('scrub-label');
  const resetBtn = document.getElementById('reset-live');
  const now = getEffectiveDate();

  scrubLabel.textContent = offsetHours === 0 ? 'Now' : `+${offsetHours}h`;
  resetBtn.hidden = offsetHours === 0;

  list.textContent = '';
  pinnedSlugs.forEach((slug) => {
    const city = BY_SLUG.get(slug);
    if (!city) return;

    const timeText = new Intl.DateTimeFormat('en-GB', {
      timeZone: city.tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(now);

    const dayText = new Intl.DateTimeFormat('en-US', {
      timeZone: city.tz,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(now);

    const hour = getLocalHour(now, city.tz);
    const isWorkHour = hour >= 9 && hour < 17;

    const row = document.createElement('div');
    row.className = 'clock-row';

    const meta = document.createElement('div');
    meta.className = 'clock-meta';

    const title = document.createElement('div');
    title.className = 'clock-city';

    const dot = document.createElement('span');
    dot.className = isWorkHour ? 'work-indicator open' : 'work-indicator';
    dot.title = isWorkHour ? 'Work hours (09:00–17:00)' : 'Outside core work hours';

    const nameSpan = document.createElement('span');
    nameSpan.textContent = city.name;

    title.appendChild(dot);
    title.appendChild(nameSpan);

    const sub = document.createElement('div');
    sub.className = 'clock-sub';
    sub.textContent = dayText;

    meta.appendChild(title);
    meta.appendChild(sub);

    const right = document.createElement('div');
    right.className = 'clock-right';

    const timeEl = document.createElement('div');
    timeEl.className = 'clock-time';
    timeEl.textContent = timeText;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'remove-btn';
    removeBtn.textContent = '×';
    removeBtn.setAttribute('aria-label', `Remove ${city.name}`);
    removeBtn.disabled = pinnedSlugs.length <= 1;
    removeBtn.addEventListener('click', () => {
      if (pinnedSlugs.length <= 1) return;
      pinnedSlugs = pinnedSlugs.filter((item) => item !== slug);
      savePins();
      renderCityOptions();
      renderClocks();
    });

    right.appendChild(timeEl);
    right.appendChild(removeBtn);

    row.appendChild(meta);
    row.appendChild(right);
    list.appendChild(row);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const slider = document.getElementById('scrub-slider');
  const resetBtn = document.getElementById('reset-live');
  const addBtn = document.getElementById('add-city');
  const select = document.getElementById('city-select');
  const copyBtn = document.getElementById('copy-discord');

  slider.addEventListener('input', () => {
    offsetHours = Number(slider.value) || 0;
    renderClocks();
  });

  resetBtn.addEventListener('click', () => {
    offsetHours = 0;
    slider.value = '0';
    renderClocks();
  });

  addBtn.addEventListener('click', () => {
    const slug = select.value;
    if (!slug || !BY_SLUG.has(slug) || pinnedSlugs.includes(slug) || pinnedSlugs.length >= 6) {
      return;
    }
    pinnedSlugs.push(slug);
    savePins();
    renderCityOptions();
    renderClocks();
  });

  copyBtn.addEventListener('click', async () => {
    const unix = Math.floor(getEffectiveDate().getTime() / 1000);
    const tag = `<t:${unix}:R>`;
    try {
      await navigator.clipboard.writeText(tag);
      copyBtn.textContent = `Copied ${tag}`;
    } catch {
      copyBtn.textContent = tag;
    }
    window.setTimeout(() => {
      copyBtn.textContent = 'Copy Discord <t:UNIX:R>';
    }, 1800);
  });

  loadPins(() => {
    renderCityOptions();
    renderClocks();
    window.setInterval(renderClocks, 15000);
  });
});
