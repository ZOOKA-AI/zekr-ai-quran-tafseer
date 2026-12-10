-- Disposable PostgreSQL only; emulate Supabase roles and auth.uid for RLS validation.
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated,service_role;
grant execute on function auth.uid() to authenticated,service_role;
\i db/schema.sql
insert into auth.users values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
insert into public.orphans_agent_chat_sessions(id,user_id) values('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),('22222222-2222-4222-8222-222222222222','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
insert into public.orphans_agent_chat_messages(session_id,user_id,role,body) values('11111111-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','user','{"text":"A"}'),('22222222-2222-4222-8222-222222222222','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','user','{"text":"B"}');
set role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',false);
do $$ begin if (select count(*) from public.orphans_agent_chat_sessions)<>1 or (select count(*) from public.orphans_agent_chat_messages)<>1 then raise exception 'RLS failed';end if;
if has_table_privilege(current_user,'public.orphans_agent_actions','UPDATE') or has_table_privilege(current_user,'public.orphans_agent_bookings','INSERT') or has_function_privilege(current_user,'public.orphans_agent_book(uuid,uuid,uuid,integer,uuid)','EXECUTE') then raise exception 'write bypass';end if;end $$;
reset role;
set role anon;
do $$ begin if has_table_privilege(current_user,'public.orphans_agent_chat_sessions','SELECT') then raise exception 'anon exposure';end if;end $$;
reset role;
insert into public.orphans_agent_services(id,title,description,active) values('33333333-3333-4333-8333-333333333333','Test service','Synthetic only',true);
insert into public.orphans_agent_slots(id,service_id,starts_at,ends_at,active) values('44444444-4444-4444-8444-444444444444','33333333-3333-4333-8333-333333333333',now()+interval '1 day',now()+interval '1 day 1 hour',true);
insert into public.orphans_agent_actions(id,user_id,session_id,action,status,expires_at) values('55555555-5555-4555-8555-555555555555','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111','{"kind":"booking","input":{"slotId":"44444444-4444-4444-8444-444444444444"}}','executing',now()+interval '10 minutes');
set role service_role;
select public.orphans_agent_book('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','44444444-4444-4444-8444-444444444444',null,null,'55555555-5555-4555-8555-555555555555');
do $$ begin begin perform public.orphans_agent_book('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','44444444-4444-4444-8444-444444444444',null,null,'55555555-5555-4555-8555-555555555555');raise exception 'unexpected success';exception when others then if sqlerrm='unexpected success' then raise;end if;end;end $$;
reset role;
select 'PASS ownership, grants, confirmation linkage and booking';
