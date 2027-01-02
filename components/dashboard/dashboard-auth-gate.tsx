'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Globe, KeyRound, Lock } from 'lucide-react';
import {
  resendVerificationEmail,
  sendPasswordResetEmail,
  signInWithGoogleOAuth,
  signInWithPassword,
  signUpWithPassword,
} from '@/lib/storage';
import { useDashboard } from './dashboard-provider';

type AuthMode = 'signin' | 'signup' | 'reset';

export function DashboardAuthGate() {
  const { supabaseReady } = useDashboard();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [needsResend, setNeedsResend] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFeedback(null);
    setNeedsResend(false);
    if (nextMode !== 'signup') {
      setConfirmPassword('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!supabaseReady) {
      setFeedback({
        ok: false,
        text: 'Cloud sign-in is temporarily unavailable right now. Please try again shortly.',
      });
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFeedback({ ok: false, text: 'Enter a valid email address.' });
      return;
    }

    if (mode === 'signin' && !password) {
      setFeedback({ ok: false, text: 'Enter your password.' });
      return;
    }

    if (mode === 'signup') {
      if (password.length < 8) {
        setFeedback({ ok: false, text: 'Password must be at least 8 characters.' });
        return;
      }
      if (password !== confirmPassword) {
        setFeedback({ ok: false, text: 'Passwords do not match.' });
        return;
      }
    }

    setSubmitting(true);
    setNeedsResend(false);
    try {
      const result =
        mode === 'signin'
          ? await signInWithPassword(cleanEmail, password)
          : mode === 'reset'
            ? await sendPasswordResetEmail(cleanEmail)
            : await signUpWithPassword(cleanEmail, password, fullName);
      setFeedback({ ok: result.ok, text: result.message });
      if (mode === 'signup' && result.ok && 'needsVerification' in result && result.needsVerification) {
        setNeedsResend(true);
      }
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

        <div className="mx-auto w-full max-w-md space-y-5 py-4">
          <div className="space-y-1.5">
            <p className="text-xs text-neutral-400">Protected Workspace</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {mode === 'signup'
                ? 'Create your account'
                : mode === 'reset'
                  ? 'Reset your password'
                  : 'Sign in to TimePilot'}
            </h2>
            <p className="text-sm text-neutral-400">
              {supabaseReady
                ? 'Use your email and password to access shared teams, polls, handoff notes, and synced schedules.'
                : 'Cloud sign-in is temporarily unavailable right now. Please try again shortly.'}
            </p>
          </div>

          {/* Clean 2-Tab Mode Control */}
          <div className="grid grid-cols-2 border border-white/20 bg-white/5 p-1 text-xs">
            {(
              [
                ['signin', 'Sign In'],
                ['signup', 'Create Account'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => switchMode(key)}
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
                Email address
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
                      onClick={() => switchMode('reset')}
                      className="text-[11px] text-neutral-400 hover:text-white transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="tp-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={mode === 'signup' ? 8 : 6}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
                    className="h-10 w-full border border-white/20 bg-neutral-900 pl-3 pr-10 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label htmlFor="tp-confirm-password" className="text-xs text-neutral-300">
                  Confirm password
                </label>
                <input
                  id="tp-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="h-10 w-full border border-white/20 bg-neutral-900 px-3 text-sm text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-10 w-full items-center justify-center gap-2 bg-white text-sm font-semibold text-neutral-950 transition-colors hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mode === 'reset' ? (
                <KeyRound className="h-4 w-4" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              <span>
                {submitting
                  ? 'Working...'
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
              onClick={() => switchMode('signin')}
              className="block w-full text-center text-xs text-neutral-400 hover:text-white"
            >
              Return to sign-in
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
            <div className="space-y-2">
              <p
                className={`border px-3.5 py-2.5 text-xs ${
                  feedback.ok
                    ? 'border-green-500/30 bg-green-500/10 text-green-300'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                }`}
              >
                {feedback.text}
              </p>
              {needsResend && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={async () => {
                    setSubmitting(true);
                    try {
                      const res = await resendVerificationEmail(email);
                      setFeedback({ ok: res.ok, text: res.message });
                    } finally {
                      setSubmitting(false);
                    }
                  }}
                  className="block w-full border border-white/20 py-2 text-center text-xs text-neutral-200 transition-colors hover:bg-white/10 disabled:opacity-50"
                >
                  Didn&apos;t get it? Resend confirmation email
                </button>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-[11px] text-neutral-500 lg:text-right">
          Protected by session authentication &amp; row-level access controls · Zero third-party trackers
        </p>
      </div>
    </div>
  );
}
