-- 테이블 사용 권한(GRANT). RLS 규칙은 schema.sql 그대로 두고, 로그인한 사용자가 테이블에 접근할 수 있게만 열어준다.
grant usage on schema public to anon, authenticated;
grant select on exhibitions to anon, authenticated;
grant select, insert, update on profiles to authenticated;
grant select, insert, update, delete on cards to authenticated;
grant select, insert, update on requests to authenticated;
grant select on matches to authenticated;
grant select, insert on messages to authenticated;
grant select, insert, delete on blocks to authenticated;
grant insert on reports to authenticated;
grant usage, select on all sequences in schema public to authenticated;
