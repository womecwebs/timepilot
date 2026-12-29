-- TimePilot Phase 6 Dashboard Collaboration Extension
-- Migration: 20261229000003_dashboard_collaboration.sql
-- Purpose: Multi-user shared team membership, collaborative handoff/activity feed,
--          and meeting rotation fairness tracking with strict RLS and Realtime.

-- ---------------------------------------------------------------------------
-- 1. Workspace Members (Multi-user shared teams with roles)
-- ---------------------------------------------------------------------------
create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  invited_email text not null check (position('@' in invited_email) > 1 and char_length(invited_email) <= 254),
  role text not null default 'editor' check (role in ('owner', 'editor', 'viewer')),
  status text not null default 'pending' check (status in ('pending', 'active', 'revoked')),
  invited_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (team_id, invited_email)
);

create index if not exists idx_workspace_members_team_id on public.workspace_members(team_id);
create index if not exists idx_workspace_members_user_id on public.workspace_members(user_id);

drop trigger if exists trg_workspace_members_updated_at on public.workspace_members;
create trigger trg_workspace_members_updated_at
  before update on public.workspace_members
  for each row execute function public.set_updated_at();

alter table public.workspace_members enable row level security;

create policy "workspace_members_select_team_access"
  on public.workspace_members for select
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.teams t
      where t.id = workspace_members.team_id
        and t.owner_id = auth.uid()
    )
    or exists (
      select 1 from public.workspace_members wm
      where wm.team_id = workspace_members.team_id
        and wm.user_id = auth.uid()
        and wm.status = 'active'
    )
  );

create policy "workspace_members_insert_owner"
  on public.workspace_members for insert
  with check (
    exists (
      select 1 from public.teams t
      where t.id = workspace_members.team_id
        and t.owner_id = auth.uid()
    )
  );

create policy "workspace_members_update_owner"
  on public.workspace_members for update
  using (
    exists (
      select 1 from public.teams t
      where t.id = workspace_members.team_id
        and t.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.teams t
      where t.id = workspace_members.team_id
        and t.owner_id = auth.uid()
    )
  );

create policy "workspace_members_delete_owner"
  on public.workspace_members for delete
  using (
    exists (
      select 1 from public.teams t
      where t.id = workspace_members.team_id
        and t.owner_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- 2. Team Activity & Handoff Comments (Live feed per team)
-- ---------------------------------------------------------------------------
create table if not exists public.team_activity (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_name text not null check (char_length(actor_name) between 1 and 100),
  action_type text not null check (action_type in ('handoff_note', 'member_updated', 'team_saved', 'poll_created', 'poll_finalized', 'rotation_logged', 'invite_sent')),
  message text not null check (char_length(message) between 1 and 500),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_team_activity_team_id on public.team_activity(team_id, created_at desc);

alter table public.team_activity enable row level security;

create policy "team_activity_select_team_access"
  on public.team_activity for select
  using (
    exists (
      select 1 from public.teams t
      where t.id = team_activity.team_id
        and (t.owner_id = auth.uid() or t.is_public = true)
    )
    or exists (
      select 1 from public.workspace_members wm
      where wm.team_id = team_activity.team_id
        and wm.user_id = auth.uid()
        and wm.status = 'active'
    )
  );

create policy "team_activity_insert_team_member"
  on public.team_activity for insert
  with check (
    (actor_user_id is null or actor_user_id = auth.uid())
    and (
      exists (
        select 1 from public.teams t
        where t.id = team_activity.team_id
          and t.owner_id = auth.uid()
      )
      or exists (
        select 1 from public.workspace_members wm
        where wm.team_id = team_activity.team_id
          and wm.user_id = auth.uid()
          and wm.status = 'active'
          and wm.role in ('owner', 'editor')
      )
    )
  );

-- ---------------------------------------------------------------------------
-- 3. Meeting Rotation Fairness History
-- ---------------------------------------------------------------------------
create table if not exists public.rotation_history (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  meeting_title text not null check (char_length(meeting_title) between 1 and 140),
  meeting_date date not null default current_date,
  burdensome_city_slug text not null,
  burdensome_member_name text not null check (char_length(burdensome_member_name) between 1 and 100),
  local_time_label text not null check (char_length(local_time_label) <= 40),
  logged_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_rotation_history_team_id on public.rotation_history(team_id, meeting_date desc);

alter table public.rotation_history enable row level security;

create policy "rotation_history_select_team_access"
  on public.rotation_history for select
  using (
    exists (
      select 1 from public.teams t
      where t.id = rotation_history.team_id
        and t.owner_id = auth.uid()
    )
    or exists (
      select 1 from public.workspace_members wm
      where wm.team_id = rotation_history.team_id
        and wm.user_id = auth.uid()
        and wm.status = 'active'
    )
  );

create policy "rotation_history_insert_team_member"
  on public.rotation_history for insert
  with check (
    (logged_by is null or logged_by = auth.uid())
    and (
      exists (
        select 1 from public.teams t
        where t.id = rotation_history.team_id
          and t.owner_id = auth.uid()
      )
      or exists (
        select 1 from public.workspace_members wm
        where wm.team_id = rotation_history.team_id
          and wm.user_id = auth.uid()
          and wm.status = 'active'
          and wm.role in ('owner', 'editor')
      )
    )
  );

-- Allow active editors in workspace_members to view/update parent team records
create policy "teams_select_workspace_member"
  on public.teams for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.team_id = teams.id
        and wm.user_id = auth.uid()
        and wm.status = 'active'
    )
  );

create policy "team_members_select_workspace_member"
  on public.team_members for select
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.team_id = team_members.team_id
        and wm.user_id = auth.uid()
        and wm.status = 'active'
    )
  );

create policy "team_members_update_workspace_editor"
  on public.team_members for update
  using (
    exists (
      select 1 from public.workspace_members wm
      where wm.team_id = team_members.team_id
        and wm.user_id = auth.uid()
        and wm.status = 'active'
        and wm.role in ('owner', 'editor')
    )
  )
  with check (
    exists (
      select 1 from public.workspace_members wm
      where wm.team_id = team_members.team_id
        and wm.user_id = auth.uid()
        and wm.status = 'active'
        and wm.role in ('owner', 'editor')
    )
  );

-- Enable Supabase Realtime replication for live collaborative updates
-- (Safe to execute if supabase_realtime publication exists)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.team_activity;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.team_members;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.poll_votes;
    exception when duplicate_object then null;
    end;
  end if;
end $$;
