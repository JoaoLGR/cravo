-- Cravo MVP schema for Supabase.
-- Run this file in the Supabase SQL Editor after creating the project.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sports (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.competitions (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid not null references public.sports(id) on delete restrict,
  name text not null,
  slug text not null,
  country text,
  type text,
  external_provider text,
  external_league_id text,
  badge_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (sport_id, slug),
  unique (external_provider, external_league_id)
);

create table if not exists public.seasons (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references public.competitions(id) on delete cascade,
  name text not null,
  year integer,
  external_season text,
  starts_at date,
  ends_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (competition_id, external_season)
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid not null references public.sports(id) on delete restrict,
  external_provider text,
  external_team_id text,
  name text not null,
  short_name text,
  badge_url text,
  country text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (external_provider, external_team_id)
);

create table if not exists public.fixtures (
  id uuid primary key default gen_random_uuid(),
  sport_id uuid not null references public.sports(id) on delete restrict,
  competition_id uuid not null references public.competitions(id) on delete cascade,
  season_id uuid not null references public.seasons(id) on delete cascade,
  external_provider text not null,
  external_event_id text not null,
  external_api_football_id text,
  event_name text,
  round text,
  stage text,
  home_team_id uuid references public.teams(id) on delete set null,
  away_team_id uuid references public.teams(id) on delete set null,
  starts_at timestamptz not null,
  starts_at_local text,
  timezone_source text,
  venue_name text,
  country text,
  city text,
  status text not null default 'scheduled' check (status in ('scheduled', 'live', 'finished', 'postponed', 'cancelled')),
  is_postponed boolean not null default false,
  provider_locked boolean not null default false,
  home_score integer,
  away_score integer,
  thumb_url text,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (external_provider, external_event_id)
);

create table if not exists public.pools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sport_id uuid not null references public.sports(id) on delete restrict,
  competition_id uuid not null references public.competitions(id) on delete restrict,
  season_id uuid not null references public.seasons(id) on delete restrict,
  created_by uuid not null references public.profiles(id) on delete restrict,
  invite_code text not null unique,
  status text not null default 'active' check (status in ('active', 'finished', 'cancelled')),
  visibility text not null default 'private' check (visibility in ('private', 'public')),
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.pool_members (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid not null references public.pools(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'participant' check (role in ('admin', 'participant')),
  status text not null default 'active' check (status in ('active', 'removed')),
  joined_at timestamptz not null default now(),
  unique (pool_id, user_id)
);

create table if not exists public.scoring_rules (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid not null unique references public.pools(id) on delete cascade,
  exact_score_points integer not null default 6,
  correct_outcome_points integer not null default 3,
  wrong_points integer not null default 0,
  no_prediction_points integer not null default 0,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.predictions (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid not null references public.pools(id) on delete cascade,
  fixture_id uuid not null references public.fixtures(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  home_score_prediction integer not null check (home_score_prediction >= 0),
  away_score_prediction integer not null check (away_score_prediction >= 0),
  points integer,
  result_type text check (result_type in ('exact_score', 'correct_outcome', 'wrong')),
  calculated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (pool_id, fixture_id, user_id)
);

create table if not exists public.pool_final_standings (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid not null references public.pools(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  "position" bigint not null,
  total_points integer not null,
  predictions_count integer not null,
  exact_scores integer not null,
  correct_outcomes integer not null,
  wrong_predictions integer not null,
  missed_predictions integer not null,
  percentage numeric(6,2) not null default 0,
  frozen_at timestamptz not null default now(),
  unique (pool_id, user_id)
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid references public.pools(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.provider_sync_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  competition_id uuid references public.competitions(id) on delete set null,
  season_id uuid references public.seasons(id) on delete set null,
  round text,
  status text not null check (status in ('success', 'skipped', 'error')),
  request_url text,
  http_status integer,
  events_found integer not null default 0,
  fixtures_inserted integer not null default 0,
  fixtures_updated integer not null default 0,
  error_message text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create table if not exists public.provider_sync_state (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  competition_id uuid not null references public.competitions(id) on delete cascade,
  season_id uuid not null references public.seasons(id) on delete cascade,
  round text not null,
  last_success_at timestamptz,
  last_attempt_at timestamptz,
  next_allowed_sync_at timestamptz,
  status text not null default 'idle' check (status in ('idle', 'running', 'success', 'error', 'skipped')),
  error_count integer not null default 0,
  last_error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, competition_id, season_id, round)
);

create index if not exists profiles_email_idx on public.profiles(email);
create index if not exists competitions_sport_idx on public.competitions(sport_id);
create index if not exists seasons_competition_idx on public.seasons(competition_id);
create index if not exists teams_sport_idx on public.teams(sport_id);
create index if not exists fixtures_competition_season_idx on public.fixtures(competition_id, season_id);
create index if not exists fixtures_competition_season_round_idx on public.fixtures(competition_id, season_id, round);
create index if not exists fixtures_starts_at_idx on public.fixtures(starts_at);
create index if not exists pools_created_by_idx on public.pools(created_by);
create index if not exists pools_competition_season_idx on public.pools(competition_id, season_id);
create index if not exists pool_members_pool_idx on public.pool_members(pool_id);
create index if not exists pool_members_user_idx on public.pool_members(user_id);
create index if not exists predictions_pool_idx on public.predictions(pool_id);
create index if not exists predictions_pool_user_idx on public.predictions(pool_id, user_id);
create index if not exists predictions_pool_fixture_idx on public.predictions(pool_id, fixture_id);
create index if not exists provider_sync_logs_recent_idx on public.provider_sync_logs(provider, started_at desc);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at before update on public.profiles
for each row execute function public.touch_updated_at();

drop trigger if exists competitions_touch_updated_at on public.competitions;
create trigger competitions_touch_updated_at before update on public.competitions
for each row execute function public.touch_updated_at();

drop trigger if exists seasons_touch_updated_at on public.seasons;
create trigger seasons_touch_updated_at before update on public.seasons
for each row execute function public.touch_updated_at();

drop trigger if exists teams_touch_updated_at on public.teams;
create trigger teams_touch_updated_at before update on public.teams
for each row execute function public.touch_updated_at();

drop trigger if exists fixtures_touch_updated_at on public.fixtures;
create trigger fixtures_touch_updated_at before update on public.fixtures
for each row execute function public.touch_updated_at();

drop trigger if exists pools_touch_updated_at on public.pools;
create trigger pools_touch_updated_at before update on public.pools
for each row execute function public.touch_updated_at();

drop trigger if exists scoring_rules_touch_updated_at on public.scoring_rules;
create trigger scoring_rules_touch_updated_at before update on public.scoring_rules
for each row execute function public.touch_updated_at();

drop trigger if exists provider_sync_state_touch_updated_at on public.provider_sync_state;
create trigger provider_sync_state_touch_updated_at before update on public.provider_sync_state
for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1), 'Participante'),
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update
  set
    name = excluded.name,
    email = excluded.email,
    avatar_url = excluded.avatar_url,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_active_pool_member(p_pool_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.pool_members pm
    where pm.pool_id = p_pool_id
      and pm.user_id = p_user_id
      and pm.status = 'active'
  );
$$;

create or replace function public.is_pool_admin(p_pool_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.pool_members pm
    where pm.pool_id = p_pool_id
      and pm.user_id = p_user_id
      and pm.role = 'admin'
      and pm.status = 'active'
  );
$$;

create or replace function public.can_submit_prediction(p_pool_id uuid, p_fixture_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.pools p
    join public.fixtures f on f.id = p_fixture_id
    where p.id = p_pool_id
      and p.status = 'active'
      and f.starts_at > now()
      and f.competition_id = p.competition_id
      and f.season_id = p.season_id
      and public.is_active_pool_member(p_pool_id, p_user_id)
  );
$$;

create or replace function public.bootstrap_pool_defaults()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.pool_members (pool_id, user_id, role, status)
  values (new.id, new.created_by, 'admin', 'active')
  on conflict (pool_id, user_id) do update
  set role = 'admin', status = 'active';

  insert into public.scoring_rules (pool_id)
  values (new.id)
  on conflict (pool_id) do nothing;

  return new;
end;
$$;

drop trigger if exists pools_bootstrap_defaults on public.pools;
create trigger pools_bootstrap_defaults
after insert on public.pools
for each row execute function public.bootstrap_pool_defaults();

create or replace function public.validate_prediction_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if not public.can_submit_prediction(new.pool_id, new.fixture_id, new.user_id) then
      raise exception 'Prediction is closed for this fixture or user is not an active pool member';
    end if;

    if auth.uid() = new.user_id then
      new.points = null;
      new.result_type = null;
      new.calculated_at = null;
    end if;
  end if;

  if tg_op = 'UPDATE' then
    if (new.home_score_prediction is distinct from old.home_score_prediction)
       or (new.away_score_prediction is distinct from old.away_score_prediction)
       or (new.fixture_id is distinct from old.fixture_id)
       or (new.pool_id is distinct from old.pool_id)
       or (new.user_id is distinct from old.user_id) then
      if not public.can_submit_prediction(new.pool_id, new.fixture_id, new.user_id) then
        raise exception 'Prediction is locked for this fixture';
      end if;

      if auth.uid() = new.user_id then
        new.points = old.points;
        new.result_type = old.result_type;
        new.calculated_at = old.calculated_at;
      end if;
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists predictions_validate_write on public.predictions;
create trigger predictions_validate_write
before insert or update on public.predictions
for each row execute function public.validate_prediction_write();

create or replace function public.create_pool(
  p_name text,
  p_sport_id uuid,
  p_competition_id uuid,
  p_season_id uuid,
  p_invite_code text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_pool_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if nullif(trim(p_name), '') is null then
    raise exception 'Pool name is required';
  end if;

  if not exists (
    select 1
    from public.competitions c
    join public.seasons s on s.competition_id = c.id
    where c.id = p_competition_id
      and c.sport_id = p_sport_id
      and s.id = p_season_id
  ) then
    raise exception 'Invalid competition or season';
  end if;

  insert into public.profiles (id, name, email)
  values (
    v_user_id,
    coalesce(nullif(split_part(auth.jwt() ->> 'email', '@', 1), ''), 'Participante'),
    coalesce(auth.jwt() ->> 'email', '')
  )
  on conflict (id) do nothing;

  insert into public.pools (
    name,
    sport_id,
    competition_id,
    season_id,
    created_by,
    invite_code,
    status,
    visibility
  )
  values (
    trim(p_name),
    p_sport_id,
    p_competition_id,
    p_season_id,
    v_user_id,
    upper(trim(p_invite_code)),
    'active',
    'private'
  )
  returning id into v_pool_id;

  insert into public.activity_logs (pool_id, user_id, event_type)
  values (v_pool_id, v_user_id, 'pool.created');

  return v_pool_id;
end;
$$;

grant execute on function public.create_pool(text, uuid, uuid, uuid, text) to authenticated;

create or replace function public.join_pool_by_code(p_invite_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pool public.pools%rowtype;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select *
  into v_pool
  from public.pools
  where upper(invite_code) = upper(trim(p_invite_code))
  limit 1;

  if v_pool.id is null then
    raise exception 'Pool invite code not found';
  end if;

  if v_pool.status <> 'active' then
    raise exception 'Pool is not accepting new members';
  end if;

  insert into public.pool_members (pool_id, user_id, role, status)
  values (v_pool.id, v_user_id, 'participant', 'active')
  on conflict (pool_id, user_id) do update
  set status = 'active';

  insert into public.activity_logs (pool_id, user_id, event_type)
  values (v_pool.id, v_user_id, 'pool.joined');

  return v_pool.id;
end;
$$;

create or replace function public.get_visible_fixture_predictions(p_pool_id uuid, p_fixture_id uuid)
returns table (
  prediction_id uuid,
  user_id uuid,
  user_name text,
  avatar_url text,
  home_score_prediction integer,
  away_score_prediction integer,
  points integer,
  result_type text,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with fixture_gate as (
    select f.starts_at
    from public.fixtures f
    join public.pools p on p.id = p_pool_id
    where f.id = p_fixture_id
      and f.competition_id = p.competition_id
      and f.season_id = p.season_id
  )
  select
    pr.id,
    pr.user_id,
    pf.name,
    pf.avatar_url,
    pr.home_score_prediction,
    pr.away_score_prediction,
    pr.points,
    pr.result_type,
    pr.created_at,
    pr.updated_at
  from public.predictions pr
  join public.profiles pf on pf.id = pr.user_id
  join public.pool_members pm on pm.pool_id = pr.pool_id and pm.user_id = pr.user_id and pm.status = 'active'
  cross join fixture_gate fg
  where pr.pool_id = p_pool_id
    and pr.fixture_id = p_fixture_id
    and public.is_active_pool_member(p_pool_id, auth.uid())
    and (
      pr.user_id = auth.uid()
      or now() >= fg.starts_at
    )
  order by pf.name asc;
$$;

create or replace function public.get_pool_ranking(p_pool_id uuid)
returns table (
  "position" bigint,
  user_id uuid,
  user_name text,
  avatar_url text,
  total_points integer,
  predictions_count integer,
  exact_scores integer,
  correct_outcomes integer,
  wrong_predictions integer,
  missed_predictions integer,
  percentage numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with pool_info as (
    select p.id, p.competition_id, p.season_id, sr.exact_score_points
    from public.pools p
    join public.scoring_rules sr on sr.pool_id = p.id
    where p.id = p_pool_id
      and public.is_active_pool_member(p.id, auth.uid())
  ),
  countable_fixtures as (
    select f.id, f.starts_at
    from public.fixtures f
    join pool_info p on p.competition_id = f.competition_id and p.season_id = f.season_id
    where f.status = 'finished'
  ),
  fixture_counts as (
    select count(*)::integer as fixtures_count, max(starts_at) as latest_finished_at
    from countable_fixtures
  ),
  member_scores as (
    select
      pm.user_id,
      pf.name as user_name,
      pf.avatar_url,
      coalesce(sum(pr.points), 0)::integer as total_points,
      count(pr.id)::integer as predictions_count,
      count(pr.id) filter (where pr.result_type = 'exact_score')::integer as exact_scores,
      count(pr.id) filter (where pr.result_type = 'correct_outcome')::integer as correct_outcomes,
      count(pr.id) filter (where pr.result_type = 'wrong')::integer as wrong_predictions,
      greatest((select fixtures_count from fixture_counts) - count(pr.id), 0)::integer as missed_predictions,
      coalesce(sum(pr.points) filter (where cf.starts_at = (select latest_finished_at from fixture_counts)), 0)::integer as latest_round_points,
      case
        when (select fixtures_count from fixture_counts) = 0 then 0::numeric
        else round((coalesce(sum(pr.points), 0)::numeric / ((select fixtures_count from fixture_counts) * (select exact_score_points from pool_info))::numeric) * 100, 2)
      end as percentage
    from public.pool_members pm
    join public.profiles pf on pf.id = pm.user_id
    cross join pool_info p
    left join public.predictions pr on pr.pool_id = p.id and pr.user_id = pm.user_id
    left join countable_fixtures cf on cf.id = pr.fixture_id
    where pm.pool_id = p.id
      and pm.status = 'active'
    group by pm.user_id, pf.name, pf.avatar_url
  ),
  ranked as (
    select
      rank() over (
        order by
          total_points desc,
          exact_scores desc,
          correct_outcomes desc,
          predictions_count desc,
          latest_round_points desc
      ) as "position",
      *
    from member_scores
  )
  select
    "position",
    user_id,
    user_name,
    avatar_url,
    total_points,
    predictions_count,
    exact_scores,
    correct_outcomes,
    wrong_predictions,
    missed_predictions,
    percentage
  from ranked
  order by "position" asc, user_name asc;
$$;

create or replace function public.finalize_pool(p_pool_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_pool_admin(p_pool_id, auth.uid()) then
    raise exception 'Only pool admins can finalize a pool';
  end if;

  update public.pools
  set status = 'finished', finished_at = coalesce(finished_at, now())
  where id = p_pool_id;

  insert into public.pool_final_standings (
    pool_id,
    user_id,
    "position",
    total_points,
    predictions_count,
    exact_scores,
    correct_outcomes,
    wrong_predictions,
    missed_predictions,
    percentage
  )
  select
    p_pool_id,
    r.user_id,
    r."position",
    r.total_points,
    r.predictions_count,
    r.exact_scores,
    r.correct_outcomes,
    r.wrong_predictions,
    r.missed_predictions,
    r.percentage
  from public.get_pool_ranking(p_pool_id) r
  on conflict (pool_id, user_id) do update
  set
    "position" = excluded."position",
    total_points = excluded.total_points,
    predictions_count = excluded.predictions_count,
    exact_scores = excluded.exact_scores,
    correct_outcomes = excluded.correct_outcomes,
    wrong_predictions = excluded.wrong_predictions,
    missed_predictions = excluded.missed_predictions,
    percentage = excluded.percentage,
    frozen_at = now();

  insert into public.activity_logs (pool_id, user_id, event_type)
  values (p_pool_id, auth.uid(), 'pool.finalized');
end;
$$;

alter table public.profiles enable row level security;
alter table public.sports enable row level security;
alter table public.competitions enable row level security;
alter table public.seasons enable row level security;
alter table public.teams enable row level security;
alter table public.fixtures enable row level security;
alter table public.pools enable row level security;
alter table public.pool_members enable row level security;
alter table public.scoring_rules enable row level security;
alter table public.predictions enable row level security;
alter table public.pool_final_standings enable row level security;
alter table public.activity_logs enable row level security;
alter table public.provider_sync_logs enable row level security;
alter table public.provider_sync_state enable row level security;

drop policy if exists "Profiles are readable by authenticated users" on public.profiles;
create policy "Profiles are readable by authenticated users"
on public.profiles for select
to authenticated
using (true);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "Reference sports are readable" on public.sports;
create policy "Reference sports are readable"
on public.sports for select
to authenticated
using (true);

drop policy if exists "Reference competitions are readable" on public.competitions;
create policy "Reference competitions are readable"
on public.competitions for select
to authenticated
using (true);

drop policy if exists "Reference seasons are readable" on public.seasons;
create policy "Reference seasons are readable"
on public.seasons for select
to authenticated
using (true);

drop policy if exists "Teams are readable by authenticated users" on public.teams;
create policy "Teams are readable by authenticated users"
on public.teams for select
to authenticated
using (true);

drop policy if exists "Fixtures are readable by pool members" on public.fixtures;
create policy "Fixtures are readable by pool members"
on public.fixtures for select
to authenticated
using (
  exists (
    select 1
    from public.pools p
    where p.competition_id = fixtures.competition_id
      and p.season_id = fixtures.season_id
      and public.is_active_pool_member(p.id, auth.uid())
  )
);

drop policy if exists "Users can create pools" on public.pools;
create policy "Users can create pools"
on public.pools for insert
to authenticated
with check (created_by = auth.uid());

drop policy if exists "Members can read own pools" on public.pools;
create policy "Members can read own pools"
on public.pools for select
to authenticated
using (public.is_active_pool_member(id, auth.uid()));

drop policy if exists "Admins can update pools" on public.pools;
create policy "Admins can update pools"
on public.pools for update
to authenticated
using (public.is_pool_admin(id, auth.uid()))
with check (public.is_pool_admin(id, auth.uid()));

drop policy if exists "Members can read members in same pool" on public.pool_members;
create policy "Members can read members in same pool"
on public.pool_members for select
to authenticated
using (public.is_active_pool_member(pool_id, auth.uid()));

drop policy if exists "Admins can remove pool members" on public.pool_members;
create policy "Admins can remove pool members"
on public.pool_members for update
to authenticated
using (public.is_pool_admin(pool_id, auth.uid()))
with check (public.is_pool_admin(pool_id, auth.uid()));

drop policy if exists "Members can read scoring rules" on public.scoring_rules;
create policy "Members can read scoring rules"
on public.scoring_rules for select
to authenticated
using (public.is_active_pool_member(pool_id, auth.uid()));

drop policy if exists "Admins can update scoring rules" on public.scoring_rules;
create policy "Admins can update scoring rules"
on public.scoring_rules for update
to authenticated
using (public.is_pool_admin(pool_id, auth.uid()))
with check (public.is_pool_admin(pool_id, auth.uid()));

drop policy if exists "Prediction visibility respects kickoff" on public.predictions;
create policy "Prediction visibility respects kickoff"
on public.predictions for select
to authenticated
using (
  user_id = auth.uid()
  or (
    public.is_active_pool_member(pool_id, auth.uid())
    and exists (
      select 1
      from public.fixtures f
      where f.id = fixture_id
        and now() >= f.starts_at
    )
  )
);

drop policy if exists "Users can create own open predictions" on public.predictions;
create policy "Users can create own open predictions"
on public.predictions for insert
to authenticated
with check (
  user_id = auth.uid()
  and public.can_submit_prediction(pool_id, fixture_id, auth.uid())
);

drop policy if exists "Users can update own open predictions" on public.predictions;
create policy "Users can update own open predictions"
on public.predictions for update
to authenticated
using (
  user_id = auth.uid()
  and public.can_submit_prediction(pool_id, fixture_id, auth.uid())
)
with check (
  user_id = auth.uid()
  and public.can_submit_prediction(pool_id, fixture_id, auth.uid())
);

drop policy if exists "Users can delete own open predictions" on public.predictions;
create policy "Users can delete own open predictions"
on public.predictions for delete
to authenticated
using (
  user_id = auth.uid()
  and public.can_submit_prediction(pool_id, fixture_id, auth.uid())
);

drop policy if exists "Members can read final standings" on public.pool_final_standings;
create policy "Members can read final standings"
on public.pool_final_standings for select
to authenticated
using (public.is_active_pool_member(pool_id, auth.uid()));

drop policy if exists "Members can read activity logs" on public.activity_logs;
create policy "Members can read activity logs"
on public.activity_logs for select
to authenticated
using (pool_id is not null and public.is_active_pool_member(pool_id, auth.uid()));

drop policy if exists "Admins can read sync logs" on public.provider_sync_logs;
create policy "Admins can read sync logs"
on public.provider_sync_logs for select
to authenticated
using (
  competition_id is null
  or exists (
    select 1
    from public.pools p
    where p.competition_id = provider_sync_logs.competition_id
      and p.season_id = provider_sync_logs.season_id
      and public.is_pool_admin(p.id, auth.uid())
  )
);

drop policy if exists "Admins can read sync state" on public.provider_sync_state;
create policy "Admins can read sync state"
on public.provider_sync_state for select
to authenticated
using (
  exists (
    select 1
    from public.pools p
    where p.competition_id = provider_sync_state.competition_id
      and p.season_id = provider_sync_state.season_id
      and public.is_pool_admin(p.id, auth.uid())
  )
);

with football as (
  insert into public.sports (name, slug)
  values ('Futebol', 'futebol')
  on conflict (slug) do update set name = excluded.name
  returning id
),
sport_row as (
  select id from football
  union
  select id from public.sports where slug = 'futebol'
  limit 1
),
seed_competitions as (
  insert into public.competitions (
    sport_id,
    name,
    slug,
    country,
    type,
    external_provider,
    external_league_id
  )
  select id, 'Brasileirao Serie A', 'brasileirao-serie-a', 'Brazil', 'league', 'thesportsdb', '4351'
  from sport_row
  union all
  select id, 'Copa do Brasil', 'copa-do-brasil', 'Brazil', 'cup', 'thesportsdb', null
  from sport_row
  union all
  select id, 'Libertadores', 'libertadores', 'South America', 'cup', 'thesportsdb', null
  from sport_row
  on conflict (sport_id, slug) do update
  set
    name = excluded.name,
    country = excluded.country,
    type = excluded.type,
    external_provider = excluded.external_provider,
    external_league_id = excluded.external_league_id
  returning id, slug
)
insert into public.seasons (competition_id, name, year, external_season)
select id, '2026', 2026, '2026'
from seed_competitions
on conflict (competition_id, external_season) do update
set name = excluded.name, year = excluded.year;
