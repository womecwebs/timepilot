'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { Globe, KeyRound, Lock, Mail } from 'lucide-react';
import {
  sendMagicLinkSignIn,
  sendPasswordResetEmail,
  signInWithGoogleOAuth,
  signInWithPassword,
  signUpWithPassword,
} from '@/lib/storage';
import { useDashboard } from './dashboard-provider';

type AuthMode = 'magic' | 'signin' | 'signup' | 'reset';

export function DashboardAuthGate() {
  const { supabaseReady } = useDashboard();
  const [mode, setMode] = useState<AuthMode>('magic');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!email.trim()) {
      setFeedback({ ok: false, text: 'Enter your email address.' });
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'magic'
          ? await sendMagicLinkSignIn(email, '/dashboard')
          : mode === 'signin'
            ? await signInWithPassword(email, password)
            : mode === 'reset'
              ? await sendPasswordResetEmail(email)
              : await signUpWithPassword(email, password, fullName);
      setFeedback({ ok: result.ok, text: result.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setFeedback(null);
    setSubmitting(true);
    try {
      const result = await signInWithGoogleOAuth();
      setFeedback({ ok: result.ok, text: result.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white grid grid-cols-1 lg:grid-cols-2">
      {/* Left Architectural Image Split */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden border-r border-white/10 p-12">
        <img
          src="/images/dashboard/auth-backdrop.jpg"
          alt="Dark monochrome architectural glass louvers"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-75"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/60 to-neutral-950/50"
        />

        <div className="relative flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight text-white">
            <Globe className="h-5 w-5" />
            <span>TimePilot</span>
          </Link>
          <span className="text-xs text-neutral-300">Workspace Cockpit</span>
        </div>

        <div className="relative max-w-md space-y-5">
          <h1 className="text-3xl xl:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            One quiet cockpit for every global team decision.
          </h1>
          <p className="text-sm leading-relaxed text-neutral-300">
            Access all 10 core TimePilot tools in a single workspace—shared team rosters, live handoff comments, meeting fairness rotation, async polls, DST radar, and creator drops.
          </p>
          <div className="grid grid-cols-2 gap-6 border-t border-white/20 pt-5 text-xs text-neutral-300">
            <div>
              <p className="font-mono text-lg font-semibold tabular-nums text-white">10</p>
              <p className="mt-0.5 text-neutral-400">Core workflow tools</p>
            </div>
            <div>
              <p className="font-mono text-lg font-semibold tabular-nums text-white">100%</p>
              <p className="mt-0.5 text-neutral-400">IANA DST-accurate math</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between lg:justify-end">
          <Link href="/" className="flex lg:hidden items-center gap-2 font-bold text-base text-white">
            <Globe className="h-4 w-4" />
            <span>TimePilot</span>
          </Link>
          <Link
            href="/"
            className="text-xs text-neutral-400 transition-colors hover:text-white"
          >
            Back to public tools
          </Link>
        </div>

        <div className="mx-auto w-full max-w-md space-y-6 py-10">
          <div className="space-y-2">
            <p className="text-xs text-neutral-400">Protected Workspace</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Sign in to TimePilot
            </h2>
            <p className="text-sm text-neutral-400">
              {supabaseReady
                ? 'Sign in with your account to access shared teams, polls, handoff notes, and synced schedules.'
                : 'Cloud sign-in is currently unavailable. Please try again in a moment.'}
            </p>
          </div>

          {/* Segmented Mode Control */}
          <div className="grid grid-cols-3 border border-white/20 bg-white/5 p-1 text-xs">
            {(
              [
                ['magic', 'Magic Link'],
                ['signin', 'Password'],
                ['signup', 'Create Account'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMode(key);
                  setFeedback(null);
                }}
                className={`py-2 font-medium transition-colors whitespace-nowrap ${
                  mode === key || (mode === 'reset' && key === 'signin')
                    ? 'bg-white text-neutral-950'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label htmlFor="tp-name" className="text-xs text-neutral-300">
                  Full name
                </label>
                <input
                  id="tp-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Maya Chen"
                  className="h-10 w-full border border-white/20 bg-neutral-900 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="tp-email" className="text-xs text-neutral-300">
                Work email
              </label>
              <input
                id="tp-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="h-10 w-full border border-white/20 bg-neutral-900 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
              />
            </div>

            {(mode === 'signin' || mode === 'signup') && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="tp-password" className="text-xs text-neutral-300">
                    Password
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setFeedback(null);
                      }}
                      className="text-[11px] text-neutral-400 hover:text-white transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="tp-password"
                  type="password"
                  required
                  minLength={mode === 'signup' ? 8 : 6}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
                  className="h-10 w-full border border-white/20 bg-neutral-900 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !supabaseReady}
              className="flex h-10 w-full items-center justify-center gap-2 bg-white text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {mode === 'magic' ? (
                <Mail className="h-4 w-4" />
              ) : mode === 'reset' ? (
                <KeyRound className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>
                {submitting
                  ? 'Working...'
                  : mode === 'magic'
                    ? 'Send Magic Link'
                    : mode === 'reset'
                      ? 'Send Reset Link'
                      : mode === 'signin'
                        ? 'Sign In'
                        : 'Create Account'}
              </span>
            </button>
          </form>

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setFeedback(null);
              }}
              className="block w-full text-center text-xs text-neutral-400 hover:text-white"
            >
              Return to password sign-in
            </button>
          )}

          {supabaseReady && (
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogle}
              className="flex h-10 w-full items-center justify-center gap-2 border border-white/20 bg-transparent text-sm font-medium text-white transition-colors hover:bg-white/10 disabled:opacity-50"
            >
              <span>Continue with Google</span>
            </button>
          )}

          {feedback && (
            <p
              className={`border px-3.5 py-2.5 text-xs ${
                feedback.ok
                  ? 'border-green-500/30 bg-green-500/10 text-green-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>

        <p className="text-center text-[11px] text-neutral-500 lg:text-right">
          Protected by session authentication &amp; row-level access controls · Zero third-party trackers
        </p>
      </div>
    </div>
  );
}
