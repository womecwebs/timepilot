'use client';

import { useState } from 'react';
import { Cloud, Check, RefreshCw } from 'lucide-react';
import { useDashboard } from './dashboard-provider';

export function DashboardSettingsClient() {
  const {
    user,
    supabaseReady,
    preferences,
    updateClockFormat,
    updateSnippetFormat,
    syncToCloud,
    exitSession,
  } = useDashboard();
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSync = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await syncToCloud();
      setSyncMessage({ ok: res.ok, text: res.message });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Settings &amp; Cloud Sync</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Manage your display preferences, Supabase database sync, and workspace session.
        </p>
      </div>

      {/* Preferences */}
      <section className="border border-white/10 bg-neutral-900/60 p-6 space-y-5">
        <h2 className="text-base font-semibold text-white">Display preferences</h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div>
            <p className="text-sm font-medium text-white">Clock format</p>
            <p className="text-xs text-neutral-400">Used across live clocks, converter, and exports.</p>
          </div>
          <div className="flex border border-white/20 bg-neutral-950 p-0.5 text-xs">
            {(['12h', '24h'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => updateClockFormat(fmt)}
                className={`px-4 py-1.5 font-mono transition-colors ${
                  preferences.clockFormat === fmt
                    ? 'bg-white text-neutral-950 font-semibold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div>
            <p className="text-sm font-medium text-white">Default snippet format</p>
            <p className="text-xs text-neutral-400">Preferred format in the 24h Time Scrubber exporter.</p>
          </div>
          <select
            value={preferences.preferredSnippetFormat}
            onChange={(e) =>
              updateSnippetFormat(e.target.value as 'slack' | 'discord' | 'email' | 'markdown')
            }
            className="h-9 border border-white/20 bg-neutral-950 px-3 text-xs text-white focus:border-white focus:outline-none"
          >
            <option value="slack">Slack</option>
            <option value="discord">Discord</option>
            <option value="email">Email</option>
            <option value="markdown">Markdown</option>
          </select>
        </div>
      </section>

      {/* Supabase Cloud Connection */}
      <section className="border border-white/10 bg-neutral-900/60 p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Cloud className="h-4 w-4" />
              <span>Supabase Auth &amp; Database</span>
            </h2>
            <p className="mt-1 text-xs text-neutral-400">
              {supabaseReady
                ? 'Environment variables detected. Cloud Auth, RLS tables, and Realtime updates are active.'
                : 'Not yet connected. Your workspace runs safely in Local Sandbox mode until you add your Supabase project keys.'}
            </p>
          </div>
          <span className="text-xs font-mono text-neutral-300 whitespace-nowrap">
            {user?.mode === 'supabase' ? 'Connected' : 'Local'}
          </span>
        </div>

        <div className="border border-white/10 bg-neutral-950 p-4 text-xs text-neutral-300 space-y-2">
          <p className="font-semibold text-white">To activate live multi-user sync:</p>
          <ol className="list-decimal ml-4 space-y-1.5 text-neutral-400">
            <li>Create a Supabase project and run the 3 SQL migrations in <code className="text-neutral-200">/supabase/migrations/</code> in order.</li>
            <li>Set <code className="text-neutral-200">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="text-neutral-200">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (<code className="text-neutral-300">sb_publishable_...</code>) in your hosting environment. Never expose <code className="text-neutral-200">SUPABASE_SECRET_KEY</code> (<code className="text-neutral-300">sb_secret_...</code>) in client variables.</li>
            <li>Sign in with Magic Link, Password, or Google OAuth on <code className="text-neutral-200">/dashboard</code>.</li>
            <li>Click &ldquo;Sync Local Workspace&rdquo; below to upload any teams, schedules, and drops saved locally.</li>
          </ol>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            disabled={syncing || !supabaseReady || user?.mode !== 'supabase'}
            onClick={handleSync}
            className="inline-flex h-9 items-center gap-1.5 bg-white px-4 text-xs font-semibold text-neutral-950 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing...' : 'Sync local workspace to cloud'}</span>
          </button>

          <button
            type="button"
            onClick={exitSession}
            className="inline-flex h-9 items-center border border-white/20 px-4 text-xs font-medium text-neutral-200 hover:bg-white/10"
          >
            {user?.mode === 'supabase' ? 'Sign out' : 'Exit sandbox mode'}
          </button>
        </div>

        {syncMessage && (
          <p
            className={`flex items-center gap-2 text-xs ${
              syncMessage.ok ? 'text-green-400' : 'text-amber-300'
            }`}
          >
            {syncMessage.ok && <Check className="h-3.5 w-3.5" />}
            <span>{syncMessage.text}</span>
          </p>
        )}
      </section>
    </div>
  );
}
