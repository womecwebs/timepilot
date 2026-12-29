-- TimePilot Row Level Security (RLS) Policies
-- Migration: 20261228000002_rls_policies.sql
-- Purpose: Enforce strict least-privilege access across all TimePilot tables.
-- Note:    Run immediately after 20261228000001_initial_schema.sql.

alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.saved_schedules enable row level security;
alter table public.meeting_polls enable row level security;
alter table public.poll_votes enable row level security;
alter table public.creator_drops enable row level security;
alter table public.dst_subscriptions enable row level security;
alter table public.api_keys enable row level security;

-- ---------------------------------------------------------------------------
-- profiles: Users can read and update only their own profile
-- ---------------------------------------------------------------------------
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- teams: Owner has full CRUD; anyone can read teams marked is_public = true
-- ---------------------------------------------------------------------------
create policy "teams_select_owner_or_public"
  on public.teams for select
  using (is_public = true or auth.uid() = owner_id);

create policy "teams_insert_owner"
  on public.teams for insert
  with check (auth.uid() = owner_id);

create policy "teams_update_owner"
  on public.teams for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "teams_delete_owner"
  on public.teams for delete
  using (auth.uid() = owner_id);

-- ---------------------------------------------------------------------------
-- team_members: Access follows parent team ownership or public visibility
-- ---------------------------------------------------------------------------
create policy "team_members_select_owner_or_public"
  on public.team_members for select
  using (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id
        and (t.is_public = true or t.owner_id = auth.uid())
    )
  );

create policy "team_members_insert_owner"
  on public.team_members for insert
  with check (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id
        and t.owner_id = auth.uid()
    )
  );

create policy "team_members_update_owner"
  on public.team_members for update
  using (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id
        and t.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id
        and t.owner_id = auth.uid()
    )
  );

create policy "team_members_delete_owner"
  on public.team_members for delete
  using (
    exists (
      select 1 from public.teams t
      where t.id = team_members.team_id
        and t.owner_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- saved_schedules: Owner manages own rows; public schedules readable by link
-- ---------------------------------------------------------------------------
create policy "saved_schedules_select_owner_or_public"
  on public.saved_schedules for select
  using (is_public = true or auth.uid() = owner_id);

create policy "saved_schedules_insert_owner"
  on public.saved_schedules for insert
  with check (auth.uid() = owner_id);

create policy "saved_schedules_update_owner"
  on public.saved_schedules for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "saved_schedules_delete_owner"
  on public.saved_schedules for delete
  using (auth.uid() = owner_id);

-- ---------------------------------------------------------------------------
-- meeting_polls: Public read (for voting links); owner manages lifecycle
-- ---------------------------------------------------------------------------
create policy "meeting_polls_select_open_or_owner"
  on public.meeting_polls for select
  using (auth.uid() = owner_id or expires_at > timezone('utc', now()));

create policy "meeting_polls_insert_owner"
  on public.meeting_polls for insert
  with check (auth.uid() = owner_id);

create policy "meeting_polls_update_owner"
  on public.meeting_polls for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "meeting_polls_delete_owner"
  on public.meeting_polls for delete
  using (auth.uid() = owner_id);

-- ---------------------------------------------------------------------------
-- poll_votes: Anyone can vote on an open, non-expired poll; poll owner reads all
-- ---------------------------------------------------------------------------
create policy "poll_votes_select_owner_or_open_poll"
  on public.poll_votes for select
  using (
    auth.uid() = voter_user_id
    or exists (
      select 1 from public.meeting_polls p
      where p.id = poll_votes.poll_id
        and (p.owner_id = auth.uid() or p.expires_at > timezone('utc', now()))
    )
  );

create policy "poll_votes_insert_open_poll"
  on public.poll_votes for insert
  with check (
    (voter_user_id is null or voter_user_id = auth.uid())
    and exists (
      select 1 from public.meeting_polls p
      where p.id = poll_votes.poll_id
        and p.status = 'open'
        and p.expires_at > timezone('utc', now())
    )
  );

create policy "poll_votes_delete_self_or_poll_owner"
  on public.poll_votes for delete
  using (
    auth.uid() = voter_user_id
    or exists (
      select 1 from public.meeting_polls p
      where p.id = poll_votes.poll_id
        and p.owner_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- creator_drops: Public countdowns readable by anyone; owner controls edits
-- ---------------------------------------------------------------------------
create policy "creator_drops_select_owner_or_public"
  on public.creator_drops for select
  using (is_public = true or auth.uid() = owner_id);

create policy "creator_drops_insert_owner"
  on public.creator_drops for insert
  with check (auth.uid() = owner_id);

create policy "creator_drops_update_owner"
  on public.creator_drops for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "creator_drops_delete_owner"
  on public.creator_drops for delete
  using (auth.uid() = owner_id);

-- ---------------------------------------------------------------------------
-- dst_subscriptions: Private per owner (server-side verified opt-in recommended)
-- ---------------------------------------------------------------------------
create policy "dst_subscriptions_select_own"
  on public.dst_subscriptions for select
  using (auth.uid() = owner_id);

create policy "dst_subscriptions_insert_own"
  on public.dst_subscriptions for insert
  with check (auth.uid() = owner_id);

create policy "dst_subscriptions_update_own"
  on public.dst_subscriptions for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "dst_subscriptions_delete_own"
  on public.dst_subscriptions for delete
  using (auth.uid() = owner_id);

-- ---------------------------------------------------------------------------
-- api_keys: Strictly private to the key owner (service-role verifies hashes)
-- ---------------------------------------------------------------------------
create policy "api_keys_select_own"
  on public.api_keys for select
  using (auth.uid() = owner_id);

create policy "api_keys_insert_own"
  on public.api_keys for insert
  with check (auth.uid() = owner_id);

create policy "api_keys_update_own"
  on public.api_keys for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "api_keys_delete_own"
  on public.api_keys for delete
  using (auth.uid() = owner_id);
