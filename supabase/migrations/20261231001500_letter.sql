-- What the printed demand letter needs. Only the representative and admins can
-- ask for it, because it lists pay.
--
-- Someone who did not agree to be named gets no name here, and no joining date
-- or wage either: the letter leaves the group, and those would point to them.

create function public.letter_view(group_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := private.require_user();
  g public.groups;
  result jsonb;
begin
  select * into g from public.groups where id = letter_view.group_id;
  if g.id is null or not (g.created_by = uid or private.is_admin_of(uid, g)) then
    raise exception 'letter_not_allowed';
  end if;

  with entries as (
    select m.*, d.section_20, d.section_26, round(m.gross_paisa * m.unpaid_months)::bigint as unpaid,
      (select count(*) from public.confirmations c where c.member_id = m.id) >= 2 as verified
    from public.members m
    cross join lateral private.dues(m, g.closed_on) d
    where m.group_id = g.id and not m.excluded
  ), sums as (
    select verified, jsonb_build_object(
      'count', count(*), 'unpaid', sum(unpaid),
      'section20', sum(section_20), 'section26', sum(section_26)
    ) as total
    from entries group by verified
  )
  select jsonb_build_object(
    'id', g.id, 'factoryName', g.factory_name, 'area', g.area, 'closedOn', g.closed_on,
    'isDemo', g.is_demo,
    'verified', (select total from sums where verified),
    'waiting', (select total from sums where not verified),
    'workers', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', e.id, 'isPermanent', e.is_permanent,
        'section20', e.section_20, 'section26', e.section_26,
        'named', case when e.name_in_letter then jsonb_build_object(
          'name', e.display_name, 'joinedOn', e.joined_on,
          'basicPaisa', e.basic_paisa, 'unpaidMonths', e.unpaid_months
        ) end
      ) order by e.created_at, e.id) from entries e where e.verified
    ), '[]'::jsonb)
  ) into result;
  return result;
end $$;

revoke execute on function public.letter_view(uuid) from public, anon;
grant execute on function public.letter_view(uuid) to authenticated;
