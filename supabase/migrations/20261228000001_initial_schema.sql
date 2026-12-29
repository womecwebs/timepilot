-- TimePilot Initial PostgreSQL / Supabase Schema
-- Migration: 20261228000001_initial_schema.sql
-- Purpose: Prepare TimePilot for future Supabase Auth + Database activation
--          without rebuilding existing local-first scheduling tools.
-- Safety:  Zero plaintext secrets; hashed API keys only; supports Sun-Thu & Mon-Fri workweeks.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Utility trigger to keep updated_at synchronized on row modifications
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. User Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 120),
  home_city_slug text,
  home_timezone text not null default 'UTC',
  clock_format text not null default '24h' check (clock_format in ('12h', '24h')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile row when a new user signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. Teams & Team Members (Supports custom work hours & Sun-Thu workweeks)
-- ---------------------------------------------------------------------------
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  share_slug text not null unique default encode(gen_random_bytes(8), 'hex'),
  is_public boolean not null default false,
  notes text check (char_length(notes) <= 500),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_teams_owner_id on public.teams(owner_id);
create index if not exists idx_teams_share_slug on public.teams(share_slug);

drop trigger if exists trg_teams_updated_at on public.teams;
create trigger trg_teams_updated_at
  before update on public.teams
  for each row execute function public.set_updated_at();

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  role text check (char_length(role) <= 80),
  city_slug text not null,
  iana_timezone text not null,
  work_start text not null default '09:00' check (work_start ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  work_end text not null default '17:00' check (work_end ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  -- ISO weekday numbers: 0=Sun, 1=Mon, ..., 6=Sat (default Mon-Fri)
  workdays smallint[] not null default array[1,2,3,4,5]::smallint[],
  handoff_note text check (char_length(handoff_note) <= 280),
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_team_members_team_id on public.team_members(team_id);

drop trigger if exists trg_team_members_updated_at on public.team_members;
create trigger trg_team_members_updated_at
  before update on public.team_members
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Saved Schedules (Reusable Time Scrubber & Meeting Presets)
-- ---------------------------------------------------------------------------
create table if not exists public.saved_schedules (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  share_token text not null unique default encode(gen_random_bytes(8), 'hex'),
  city_slugs text[] not null check (cardinality(city_slugs) between 1 and 12),
  target_date date not null default current_date,
  duration_minutes integer not null default 60 check (duration_minutes in (15, 30, 45, 60, 90, 120, 180)),
  selected_utc_minutes integer check (selected_utc_minutes is null or (selected_utc_minutes >= 0 and selected_utc_minutes < 1440)),
  preferred_snippet_format text not null default 'slack' check (preferred_snippet_format in ('slack', 'discord', 'email', 'markdown')),
  is_public boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_saved_schedules_owner_id on public.saved_schedules(owner_id);
create index if not exists idx_saved_schedules_share_token on public.saved_schedules(share_token);

drop trigger if exists trg_saved_schedules_updated_at on public.saved_schedules;
create trigger trg_saved_schedules_updated_at
  before update on public.saved_schedules
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Async Meeting Polls & Guest-Friendly Votes
-- ---------------------------------------------------------------------------
create table if not exists public.meeting_polls (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  slug text not null unique default encode(gen_random_bytes(6), 'hex'),
  title text not null check (char_length(title) between 1 and 140),
  description text check (char_length(description) <= 500),
  duration_minutes integer not null default 60 check (duration_minutes in (15, 30, 45, 60, 90, 120, 180)),
  candidate_slots jsonb not null, -- Array of ISO UTC timestamps: ["2026-03-18T14:00:00Z", ...]
  status text not null default 'open' check (status in ('open', 'closed', 'finalized')),
  finalized_slot timestamptz,
  expires_at timestamptz not null default (timezone('utc', now()) + interval '30 days'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_meeting_polls_owner_id on public.meeting_polls(owner_id);
create index if not exists idx_meeting_polls_slug on public.meeting_polls(slug);
create index if not exists idx_meeting_polls_status on public.meeting_polls(status);

drop trigger if exists trg_meeting_polls_updated_at on public.meeting_polls;
create trigger trg_meeting_polls_updated_at
  before update on public.meeting_polls
  for each row execute function public.set_updated_at();

create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.meeting_polls(id) on delete cascade,
  voter_user_id uuid references auth.users(id) on delete set null,
  voter_name text not null check (char_length(voter_name) between 1 and 100),
  voter_timezone text not null default 'UTC',
  -- Map of ISO UTC slot string -> "yes" | "maybe" | "no"
  choices jsonb not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_poll_votes_poll_id on public.poll_votes(poll_id);

-- ---------------------------------------------------------------------------
-- 5. Creator Drops (YouTube Premieres, Twitch, Kick, TikTok Live, Launches)
-- ---------------------------------------------------------------------------
create table if not exists public.creator_drops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  slug text not null unique default encode(gen_random_bytes(6), 'hex'),
  title text not null check (char_length(title) between 1 and 140),
  platform text not null default 'youtube' check (platform in ('youtube', 'twitch', 'kick', 'tiktok', 'instagram', 'launch', 'other')),
  event_utc timestamptz not null,
  host_timezone text not null default 'UTC',
  audience_cities text[] not null default array['los-angeles','new-york','sao-paulo','london','berlin','dubai','mumbai','manila','tokyo','sydney'],
  template_note text check (char_length(template_note) <= 400),
  is_public boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_creator_drops_owner_id on public.creator_drops(owner_id);
create index if not exists idx_creator_drops_slug on public.creator_drops(slug);
create index if not exists idx_creator_drops_event_utc on public.creator_drops(event_utc);

drop trigger if exists trg_creator_drops_updated_at on public.creator_drops;
create trigger trg_creator_drops_updated_at
  before update on public.creator_drops
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. DST Transition Alert Subscriptions (Email / Webhook Opt-In)
-- ---------------------------------------------------------------------------
create table if not exists public.dst_subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  email text not null check (position('@' in email) > 1 and char_length(email) <= 254),
  city_pair text[] not null check (cardinality(city_pair) between 2 and 6),
  lead_days smallint not null default 7 check (lead_days in (1, 3, 7, 14)),
  verified_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_dst_subscriptions_owner_id on public.dst_subscriptions(owner_id);
create index if not exists idx_dst_subscriptions_email on public.dst_subscriptions(lower(email));

-- ---------------------------------------------------------------------------
-- 7. Developer API Keys (Hashed Storage Only — Never Plaintext!)
-- ---------------------------------------------------------------------------
create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80),
  key_prefix text not null check (char_length(key_prefix) between 4 and 16),
  key_hash text not null unique, -- SHA-256 hex hash of secret token
  tier text not null default 'free' check (tier in ('free', 'pro')),
  daily_quota integer not null default 1000 check (daily_quota > 0),
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_api_keys_owner_id on public.api_keys(owner_id);
create index if not exists idx_api_keys_key_hash on public.api_keys(key_hash);
