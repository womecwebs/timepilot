'use client';

import { useMemo, useState } from 'react';
import { cities } from '@/lib/timezone-data';
import { countryInfo } from '@/lib/country-info';
import { getTimezoneOffset, getTimezoneOffsetString } from '@/lib/timezone-utils';
import { PublicHolidays } from '@/components/public-holidays';

const ALL_COUNTRIES = Object.entries(countryInfo)
  .map(([name, info]) => ({ name, code: info.code }))
  .sort((a, b) => a.name.localeCompare(b.name));

function formatOffsetDelta(hoursDelta: number): string {
  const absMinutes = Math.round(Math.abs(hoursDelta) * 60);
  if (absMinutes === 0) return 'Same time';
  const h = Math.floor(absMinutes / 60);
  const m = absMinutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} ${h === 1 ? 'hour' : 'hours'}`;
  return `${h}h ${m}m`;
}

export function ToolSpecialistPanel({ purpose }: { purpose: string }) {
  if (purpose === 'holiday') return <HolidayComparison />;
  if (!['offset', 'difference', 'dst', 'api'].includes(purpose)) return null;
  return <TimezoneDiagnostic purpose={purpose} />;
}

function TimezoneDiagnostic({ purpose }: { purpose: string }) {
  const [firstSlug, setFirstSlug] = useState('london');
  const [secondSlug, setSecondSlug] = useState('new-york');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const first = cities.find((city) => city.citySlug === firstSlug) || cities[0];
  const second = cities.find((city) => city.citySlug === secondSlug) || cities[1];
  const instant = useMemo(() => new Date(`${date}T12:00:00Z`), [date]);

  const firstOffset = getTimezoneOffset(first.timezone, instant);
  const secondOffset = getTimezoneOffset(second.timezone, instant);
  const diff = secondOffset - firstOffset;

  const year = date.slice(0, 4);
  const january = useMemo(() => new Date(`${year}-01-15T12:00:00Z`), [year]);
  const july = useMemo(() => new Date(`${year}-07-15T12:00:00Z`), [year]);

  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-5">
      <h2 className="text-lg font-semibold tracking-tight text-foreground">
        {purpose === 'api'
          ? 'Reproducible timezone JSON diagnostic'
          : purpose === 'dst'
          ? 'DST change checker'
          : 'Date-specific timezone diagnostic'}
      </h2>

      <div className="grid sm:grid-cols-3 gap-3">
        <CitySelect label="First location" value={firstSlug} onChange={setFirstSlug} />
        <CitySelect label="Second location" value={secondSlug} onChange={setSecondSlug} />
        <label className="text-xs font-medium text-muted-foreground">
          Calculation date
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-sm tabular-nums text-foreground"
          />
        </label>
      </div>

      <div className="grid sm:grid-cols-3 gap-3" aria-live="polite">
        <ResultCard
          label={first.name}
          value={getTimezoneOffsetString(first.timezone, instant)}
          detail={first.timezone}
        />
        <ResultCard
          label={second.name}
          value={getTimezoneOffsetString(second.timezone, instant)}
          detail={second.timezone}
        />
        <ResultCard
          label="Difference"
          value={formatOffsetDelta(diff)}
          detail={
            diff === 0
              ? 'Identical UTC offset on this date'
              : `${second.name} is ${diff > 0 ? 'ahead of' : 'behind'} ${first.name}`
          }
        />
      </div>

      {purpose === 'dst' && (
        <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Seasonal offset comparison</h3>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            {[first, second].map((city) => {
              const jan = getTimezoneOffset(city.timezone, january);
              const jul = getTimezoneOffset(city.timezone, july);
              return (
                <div key={city.id} className="space-y-1">
                  <strong className="text-foreground">{city.name}</strong>
                  <p className="font-mono text-xs tabular-nums text-foreground">
                    Jan: {getTimezoneOffsetString(city.timezone, january)} · Jul:{' '}
                    {getTimezoneOffsetString(city.timezone, july)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {jan === jul
                      ? 'No seasonal offset change detected this year.'
                      : `Seasonal policy shifts the offset by ${formatOffsetDelta(jul - jan)}.`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {purpose === 'api' && <PublicApiPlayground />}
    </section>
  );
}

type EndpointKey = 'time' | 'convert' | 'overlap' | 'dst';

const ENDPOINT_PRESETS: Record<EndpointKey, { label: string; path: string; description: string }> = {
  time: {
    label: 'GET /api/v1/time',
    path: '/api/v1/time?tz=Asia/Tokyo',
    description: 'Live UTC instant, offset, Unix timestamp, abbreviation, and DST flag.',
  },
  convert: {
    label: 'GET /api/v1/convert',
    path: '/api/v1/convert?from=America/New_York&to=Europe/London&at=2026-03-20T14:00:00Z',
    description: 'Convert any ISO-8601 or Unix instant between two IANA timezones.',
  },
  overlap: {
    label: 'GET /api/v1/overlap',
    path: '/api/v1/overlap?cities=london,new-york,mumbai&date=2026-06-15&duration=60',
    description: 'Score the top 5 global meeting windows across 2–8 cities.',
  },
  dst: {
    label: 'GET /api/v1/dst',
    path: '/api/v1/dst?tz=Europe/London&year=2026',
    description: 'Exact calendar-year DST spring-forward and fall-back transitions.',
  },
};

function PublicApiPlayground() {
  const [endpoint, setEndpoint] = useState<EndpointKey>('time');
  const [requestPath, setRequestPath] = useState<string>(ENDPOINT_PRESETS.time.path);
  const [lang, setLang] = useState<'curl' | 'js' | 'python'>('curl');
  const [responseText, setResponseText] = useState<string>('');
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const selectEndpoint = (key: EndpointKey) => {
    setEndpoint(key);
    setRequestPath(ENDPOINT_PRESETS[key].path);
    setResponseText('');
    setStatusCode(null);
  };

  const fullUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${requestPath}`
      : `https://timepilots.netlify.app${requestPath}`;

  const snippet =
    lang === 'curl'
      ? `curl -s "${fullUrl}" | jq`
      : lang === 'js'
      ? `const res = await fetch("${fullUrl}");\nconst data = await res.json();\nconsole.log(data);`
      : `import requests\n\nres = requests.get("${fullUrl}", timeout=10)\nprint(res.json())`;

  const runLiveRequest = async () => {
    setLoading(true);
    try {
      const res = await fetch(requestPath);
      setStatusCode(res.status);
      const data = await res.json();
      setResponseText(JSON.stringify(data, null, 2));
    } catch {
      setStatusCode(0);
      setResponseText(JSON.stringify({ error: 'Network error calling endpoint' }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  const copySnippet = async () => {
    await navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4 border-t border-border pt-5">
      <div className="relative overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950 p-5">
        <img
          src="/images/features/developer-api.jpg"
          alt="Dark minimalist developer console showing time API JSON responses"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-black/70 to-black/40" />
        <div className="relative z-10">
          <div className="text-xs font-mono uppercase tracking-wider text-neutral-400">
            Free Public REST API · 60 req/min · CORS Enabled
          </div>
          <h3 className="text-base font-bold text-white mt-1">
            Live /api/v1/* Request Builder
          </h3>
          <p className="text-xs text-neutral-300 mt-1 max-w-xl">
            No API key required. Test real endpoints below and copy ready-to-run snippets for cURL, JavaScript, or Python.
          </p>
        </div>
      </div>

      {/* Endpoint tabs */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(ENDPOINT_PRESETS) as EndpointKey[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => selectEndpoint(key)}
            className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
              endpoint === key
                ? 'border-foreground bg-foreground text-background font-semibold'
                : 'border-border bg-muted/40 hover:border-foreground/50'
            }`}
          >
            {ENDPOINT_PRESETS[key].label}
          </button>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">{ENDPOINT_PRESETS[endpoint].description}</p>

      {/* Editable query URL + Send button */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={requestPath}
          onChange={(e) => setRequestPath(e.target.value)}
          className="flex-1 h-10 rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground"
        />
        <button
          type="button"
          onClick={runLiveRequest}
          disabled={loading}
          className="h-10 rounded-md bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? 'Sending…' : 'Send Live Request'}
        </button>
      </div>

      {/* Code snippet tabs */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(['curl', 'js', 'python'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`rounded border px-2.5 py-1 text-[11px] font-medium uppercase ${
                  lang === l
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {l === 'js' ? 'fetch' : l}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={copySnippet}
            className="rounded border border-border px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground"
          >
            {copied ? 'Copied!' : 'Copy snippet'}
          </button>
        </div>
        <pre className="overflow-auto rounded-lg border border-border bg-neutral-950 p-3.5 font-mono text-xs text-neutral-100">
          <code>{snippet}</code>
        </pre>
      </div>

      {/* Live Response */}
      {responseText && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">Response</span>
            <span
              className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                statusCode && statusCode >= 200 && statusCode < 300
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-red-500/20 text-red-400'
              }`}
            >
              HTTP {statusCode}
            </span>
          </div>
          <pre className="max-h-96 overflow-auto rounded-lg border border-border bg-neutral-950 p-4 font-mono text-xs text-neutral-100">
            <code>{responseText}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

function CitySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="text-xs font-medium text-muted-foreground">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
      >
        {cities.map((city) => (
          <option key={city.id} value={city.citySlug}>
            {city.name}, {city.country}
          </option>
        ))}
      </select>
    </label>
  );
}

function ResultCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-muted/40 p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono text-xl sm:text-2xl font-bold tabular-nums text-foreground">
        {value}
      </div>
      <div className="mt-1 text-xs text-muted-foreground truncate">{detail}</div>
    </div>
  );
}

function HolidayComparison() {
  const [firstCode, setFirstCode] = useState('US');
  const [secondCode, setSecondCode] = useState('GB');

  const getCountryName = (code: string) =>
    ALL_COUNTRIES.find((item) => item.code === code)?.name || code;

  return (
    <section className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          Compare upcoming national holidays
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Covering all {ALL_COUNTRIES.length} countries in TimePilot’s directory.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <CountrySelect label="First country" value={firstCode} onChange={setFirstCode} />
        <CountrySelect label="Second country" value={secondCode} onChange={setSecondCode} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <PublicHolidays country={getCountryName(firstCode)} countryCode={firstCode} />
        <PublicHolidays country={getCountryName(secondCode)} countryCode={secondCode} />
      </div>

      <p className="text-xs text-muted-foreground">
        Nationwide public holidays only. Confirm regional, religious, and company closures with participants.
      </p>
    </section>
  );
}

function CountrySelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="text-xs font-medium text-muted-foreground">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground"
      >
        {ALL_COUNTRIES.map((country) => (
          <option key={country.code} value={country.code}>
            {country.name}
          </option>
        ))}
      </select>
    </label>
  );
}
