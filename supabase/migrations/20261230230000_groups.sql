-- Groups of workers from one closed factory.
--
-- The tables have row level security on and no policies, so the browser cannot
-- read or write them directly. Everything goes through the functions below,
-- which check who is asking. A worker's pay is returned only to the person who
-- entered it, the group's representative and admins.

-- Accounts with a password. Workers are anonymous and have no row here.
-- The demo passwords are public, so a demo admin sees demo groups only.
create table public.accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  is_admin boolean not null,
  is_demo boolean not null
);

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  factory_name text not null check (char_length(btrim(factory_name)) between 2 and 80),
  area text not null check (char_length(btrim(area)) between 2 and 60),
  closed_on date not null,
  join_code text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  created_by uuid not null references auth.users (id) on delete cascade,
  is_demo boolean not null,
  created_at timestamptz not null default now()
);
create index on public.groups (created_by);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  entered_by uuid not null references auth.users (id) on delete cascade,
  for_someone_else boolean not null,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 40),
  name_in_letter boolean not null,
  joined_on date not null,
  basic_paisa bigint not null check (basic_paisa > 0),
  gross_paisa bigint not null check (gross_paisa <= 100000000),
  unpaid_months numeric(4, 2) not null check (unpaid_months between 0 and 60),
  is_permanent boolean not null,
  -- Set by an admin. The entry stays, but is left out of totals and the letter.
  excluded boolean not null default false,
  created_at timestamptz not null default now(),
  check (basic_paisa <= gross_paisa)
);
create index on public.members (group_id);
-- One entry for yourself in each group.
create unique index one_own_entry on public.members (group_id, entered_by) where not for_someone_else;

create table public.confirmations (
  member_id uuid not null references public.members (id) on delete cascade,
  confirmed_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (member_id, confirmed_by)
);

alter table public.accounts enable row level security;
alter table public.groups enable row level security;
alter table public.members enable row level security;
alter table public.confirmations enable row level security;
revoke all on public.accounts, public.groups, public.members, public.confirmations from public, anon, authenticated;

create schema private;

create function private.require_user() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  return auth.uid();
end $$;

create function private.is_demo(uid uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.accounts where user_id = uid and is_demo)
$$;

create function private.is_admin_of(uid uuid, g public.groups) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.accounts a
    where a.user_id = uid and a.is_admin and (g.is_demo or not a.is_demo)
  )
$$;

create function private.has_own_entry(uid uuid, gid uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.members
    where group_id = gid and entered_by = uid and not for_someone_else
  )
$$;

-- The same sums as src/lib/dues.ts. groups.test.ts checks that they agree.
create function private.dues(m public.members, closed_on date, out section_20 bigint, out section_26 bigint)
language plpgsql immutable set search_path = '' as $$
declare
  months int := (extract(year from closed_on) - extract(year from m.joined_on)) * 12
    + extract(month from closed_on) - extract(month from m.joined_on)
    - (extract(day from closed_on) < extract(day from m.joined_on))::int;
  years int := months / 12;
  base bigint := round(m.gross_paisa * m.unpaid_months) + m.basic_paisa * years;
begin
  section_20 := base + case when years >= 1 then m.basic_paisa else 0 end;
  -- Section 26 is worked out for permanent workers only.
  section_26 := case when m.is_permanent then base + m.basic_paisa * 4 else section_20 end;
end $$;

create function public.create_group(factory_name text, area text, closed_on date) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
  demo boolean := private.is_demo(uid);
  new_id uuid;
begin
  if closed_on > current_date + 1 then raise exception 'closed_in_future'; end if;
  if (select count(*) from public.groups g where g.created_by = uid) >= (case when demo then 200 else 5 end) then
    raise exception 'too_many_groups';
  end if;
  insert into public.groups (factory_name, area, closed_on, created_by, is_demo)
  values (btrim(create_group.factory_name), btrim(create_group.area), create_group.closed_on, uid, demo)
  returning id into new_id;
  return new_id;
end $$;

-- What someone with the link sees before joining. No names and no money.
create function public.preview_group(code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
begin
  return (
    select jsonb_build_object(
      'id', g.id, 'factoryName', g.factory_name, 'area', g.area, 'closedOn', g.closed_on,
      'alreadyJoined', private.has_own_entry(uid, g.id)
    )
    from public.groups g where g.join_code = lower(btrim(code))
  );
end $$;

create function public.join_group(
  code text, display_name text, for_someone_else boolean, name_in_letter boolean,
  joined_on date, basic_paisa bigint, gross_paisa bigint, unpaid_months numeric, is_permanent boolean
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
  g public.groups;
begin
  select * into g from public.groups where join_code = lower(btrim(code));
  if g.id is null then raise exception 'group_not_found'; end if;
  if join_group.joined_on > g.closed_on or join_group.joined_on < g.closed_on - interval '50 years' then
    raise exception 'joined_on_invalid';
  end if;
  if not join_group.for_someone_else and private.has_own_entry(uid, g.id) then
    raise exception 'already_joined';
  end if;
  if (select count(*) from public.members m where m.group_id = g.id and m.entered_by = uid) >= 20 then
    raise exception 'too_many_entries';
  end if;
  insert into public.members (
    group_id, entered_by, for_someone_else, display_name, name_in_letter,
    joined_on, basic_paisa, gross_paisa, unpaid_months, is_permanent
  ) values (
    g.id, uid, join_group.for_someone_else, btrim(join_group.display_name), join_group.name_in_letter,
    join_group.joined_on, join_group.basic_paisa, join_group.gross_paisa,
    join_group.unpaid_months, join_group.is_permanent
  );
  return g.id;
end $$;

create function public.confirm_member(member_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
  m public.members;
begin
  select * into m from public.members where id = confirm_member.member_id;
  -- The same answer for "no such entry" and "not your group" gives nothing away.
  if m.id is null or not private.has_own_entry(uid, m.group_id) then raise exception 'not_allowed'; end if;
  if m.entered_by = uid then raise exception 'own_entry'; end if;
  insert into public.confirmations values (m.id, uid) on conflict do nothing;
end $$;

create function public.delete_entry(member_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
begin
  delete from public.members m where m.id = delete_entry.member_id and m.entered_by = uid;
  if not found then raise exception 'not_allowed'; end if;
end $$;

create function public.group_view(group_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
  g public.groups;
  sees_pay boolean;
  result jsonb;
begin
  select * into g from public.groups where id = group_view.group_id;
  sees_pay := g.created_by = uid or private.is_admin_of(uid, g);
  if g.id is null or not (sees_pay or exists (
    select 1 from public.members m where m.group_id = g.id and m.entered_by = uid
  )) then
    raise exception 'not_allowed';
  end if;

  with entries as (
    select m.*, d.section_20, d.section_26,
      (select count(*) from public.confirmations c where c.member_id = m.id) as confirmations,
      exists (select 1 from public.confirmations c where c.member_id = m.id and c.confirmed_by = uid) as confirmed_by_me
    from public.members m
    cross join lateral private.dues(m, g.closed_on) d
    where m.group_id = g.id
  ), verified as (
    select count(*) as n, coalesce(sum(section_20), 0) as s20, coalesce(sum(section_26), 0) as s26
    from entries where confirmations >= 2 and not excluded
  )
  select jsonb_build_object(
    'id', g.id, 'factoryName', g.factory_name, 'area', g.area, 'closedOn', g.closed_on,
    'joinCode', g.join_code, 'isDemo', g.is_demo,
    'canSeeLetter', sees_pay,
    'canConfirm', private.has_own_entry(uid, g.id),
    'memberCount', (select count(*) from entries),
    'verifiedCount', v.n,
    -- With only a few entries a total would give away one person's pay.
    'verifiedTotal', case when sees_pay or v.n >= 5
      then jsonb_build_object('section20', v.s20, 'section26', v.s26) end,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', e.id, 'name', e.display_name, 'joinedYear', extract(year from e.joined_on)::int,
        'confirmations', e.confirmations, 'confirmedByMe', e.confirmed_by_me,
        'isMine', e.entered_by = uid, 'excluded', e.excluded,
        'dues', case when sees_pay or e.entered_by = uid
          then jsonb_build_object('section20', e.section_20, 'section26', e.section_26) end
      ) order by e.created_at, e.id) from entries e
    ), '[]'::jsonb)
  ) into result from verified v;
  return result;
end $$;

create function public.my_groups() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', g.id, 'factoryName', g.factory_name, 'area', g.area, 'closedOn', g.closed_on
  ) order by g.created_at desc), '[]'::jsonb)
  from public.groups g
  where private.require_user() is not null and (
    g.created_by = auth.uid()
    or exists (select 1 from public.members m where m.group_id = g.id and m.entered_by = auth.uid())
  )
$$;

revoke all on schema private from public;
revoke execute on all functions in schema private from public;
revoke execute on all functions in schema public from public, anon;
grant execute on function
  public.create_group(text, text, date),
  public.preview_group(text),
  public.join_group(text, text, boolean, boolean, date, bigint, bigint, numeric, boolean),
  public.confirm_member(uuid),
  public.delete_entry(uuid),
  public.group_view(uuid),
  public.my_groups()
to authenticated;
