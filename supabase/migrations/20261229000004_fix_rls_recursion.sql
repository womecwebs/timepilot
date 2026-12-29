-- TimePilot RLS Hardening Follow-up
-- Migration: 20261229000004_fix_rls_recursion.sql
-- Purpose: Eliminate recursive policy lookup on public.workspace_members
--          and allow team owners to delete rotation history records.

create or replace function public.is_active_workspace_member(target_team_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members wm
    where wm.team_id = target_team_id
      and wm.user_id = auth.uid()
      and wm.status = 'active'
  );
$$;

drop policy if exists "workspace_members_select_team_access" on public.workspace_members;
create policy "workspace_members_select_team_access"
  on public.workspace_members for select
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.teams t
      where t.id = workspace_members.team_id
        and t.owner_id = auth.uid()
    )
    or public.is_active_workspace_member(workspace_members.team_id)
  );

drop policy if exists "rotation_history_delete_owner" on public.rotation_history;
create policy "rotation_history_delete_owner"
  on public.rotation_history for delete
  using (
    exists (
      select 1 from public.teams t
      where t.id = rotation_history.team_id
        and t.owner_id = auth.uid()
    )
    or logged_by = auth.uid()
  );
