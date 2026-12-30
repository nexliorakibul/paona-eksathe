-- Run once in the SQL editor, after creating these three users in
-- Authentication, Users. It gives them their roles. Safe to run again.
insert into public.accounts (user_id, is_admin, is_demo)
select id, email = 'admin@example.com', true
from auth.users
where email in ('sromik@example.com', 'protinidhi@example.com', 'admin@example.com')
on conflict (user_id) do update set is_admin = excluded.is_admin, is_demo = excluded.is_demo;

-- Should show three rows.
select u.email, a.is_admin, a.is_demo
from public.accounts a join auth.users u on u.id = a.user_id;
