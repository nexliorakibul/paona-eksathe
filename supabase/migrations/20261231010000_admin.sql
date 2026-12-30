-- The admin overview: totals by area, every group, and entries worth a second look.

create function public.my_account() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('isAdmin', is_admin, 'isDemo', is_demo)
  from public.accounts where user_id = auth.uid()
$$;

create function public.admin_view() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
  result jsonb;
begin
  if not exists (select 1 from public.accounts where user_id = uid and is_admin) then
    raise exception 'admin_only';
  end if;

  with visible as (
    select * from public.groups g where private.is_admin_of(uid, g)
  ), typical as (
    -- The middle wage means little in a very small group.
    select m.group_id, percentile_cont(0.5) within group (order by m.gross_paisa) as wage
    from public.members m group by m.group_id having count(*) >= 5
  ), entries as (
    select m.*, g.factory_name, g.area, d.section_20, d.section_26,
      not m.excluded
        and (select count(*) from public.confirmations c where c.member_id = m.id) >= 2 as verified,
      array_remove(array[
        case when m.unpaid_months > 12 then 'long_unpaid' end,
        case when m.gross_paisa > 3 * t.wage then 'high_wage' end,
        case when count(*) over (
          partition by m.group_id, lower(btrim(m.display_name)), m.joined_on
        ) > 1 then 'duplicate' end,
        case when count(*) over (partition by m.group_id, m.entered_by) > 5 then 'many_by_one' end
      ], null) as reasons
    from public.members m
    join visible g on g.id = m.group_id
    left join typical t on t.group_id = m.group_id
    cross join lateral private.dues(m, g.closed_on) d
  ), per_group as (
    select g.id, g.factory_name, g.area, g.closed_on, g.is_demo, g.created_at,
      count(e.id) as members,
      count(e.id) filter (where e.verified) as verified,
      coalesce(sum(e.section_20) filter (where e.verified), 0) as s20,
      coalesce(sum(e.section_26) filter (where e.verified), 0) as s26
    from visible g left join entries e on e.group_id = g.id
    group by g.id, g.factory_name, g.area, g.closed_on, g.is_demo, g.created_at
  ), per_area as (
    select area, count(*) as groups, sum(verified) as verified, sum(s20) as s20
    from per_group group by area
  )
  select jsonb_build_object(
    'totals', (select jsonb_build_object(
      'groups', count(*), 'members', coalesce(sum(members), 0), 'verified', coalesce(sum(verified), 0),
      'section20', coalesce(sum(s20), 0), 'section26', coalesce(sum(s26), 0)
    ) from per_group),
    'areas', (select coalesce(jsonb_agg(jsonb_build_object(
      'area', area, 'groups', groups, 'verified', verified, 'section20', s20
    ) order by s20 desc, area), '[]'::jsonb) from per_area),
    'groups', (select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'factoryName', factory_name, 'area', area, 'closedOn', closed_on,
      'isDemo', is_demo, 'members', members, 'verified', verified, 'section20', s20
    ) order by created_at desc, id), '[]'::jsonb) from per_group),
    'flagged', (select coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'groupId', group_id, 'factoryName', factory_name, 'name', display_name,
      'reasons', to_jsonb(reasons), 'excluded', excluded, 'section20', section_20
    ) order by excluded, created_at desc, id), '[]'::jsonb)
      from entries where excluded or cardinality(reasons) > 0)
  ) into result;
  return result;
end $$;

-- Reversible, so a wrong call by an admin never destroys a worker's entry.
create function public.set_excluded(member_id uuid, excluded boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
begin
  update public.members m set excluded = set_excluded.excluded
  from public.groups g
  where m.id = set_excluded.member_id and g.id = m.group_id and private.is_admin_of(uid, g);
  if not found then raise exception 'not_allowed'; end if;
end $$;

revoke execute on function public.my_account(), public.admin_view(), public.set_excluded(uuid, boolean)
  from public, anon;
grant execute on function public.my_account(), public.admin_view(), public.set_excluded(uuid, boolean)
  to authenticated;
