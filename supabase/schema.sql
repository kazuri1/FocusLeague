-- Tables, policies and realtime settings the app expects, for setting up a new Supabase project.
--
-- It was written from the queries in the code, because the live database was set up by hand.
-- Every statement is safe to run again. "create table if not exists" leaves a table that is
-- already there alone, so compare the columns with yours before relying on it.

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  description text,
  color text,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  title text not null,
  note text,
  est_pomodoros integer not null default 1,
  completed_pomodoros integer not null default 0,
  is_completed boolean not null default false,
  scheduled_date date,
  due_date date,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.pomodoro_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  task_id uuid references public.tasks (id) on delete set null,
  type text not null default 'focus',
  duration integer not null,
  completed boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.timer_state (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  mode text not null default 'pomodoro',
  is_playing boolean not null default false,
  time_left integer not null,
  last_updated timestamptz not null default now(),
  pomodoros_completed integer not null default 0,
  active_task_id uuid references public.tasks (id) on delete set null
);

-- For a database from before project descriptions were stored.
alter table public.projects add column if not exists description text;

do $$
declare
  name text;
begin
  foreach name in array array['projects', 'tasks', 'pomodoro_sessions', 'timer_state'] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('drop policy if exists "Own rows only" on public.%I', name);
    execute format(
      'create policy "Own rows only" on public.%I for all to authenticated
         using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))',
      name
    );
  end loop;

  -- The app listens to these two for syncing between devices.
  foreach name in array array['tasks', 'timer_state'] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', name);
    end if;
  end loop;
end $$;
