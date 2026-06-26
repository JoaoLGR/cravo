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
