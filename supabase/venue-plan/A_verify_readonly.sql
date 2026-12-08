-- [A 적용 후 확인] 읽기 전용. 모든 '문제' 칸이 0 이어야 정상.
select '카드↔방문 연결 안 된 로그인 카드' as 점검, count(*) as 문제 from cards where user_id is not null and venue_id is not null and visit_id is null
union all select '공간 없는 로그인 카드', count(*) from cards where user_id is not null and venue_id is null
union all select '카드 없는 완료 방문', count(*) from visits v where status = 'completed' and not exists(select 1 from cards c where c.visit_id = v.id)
union all select '공간 없는 전시', count(*) from exhibitions where venue_id is null
union all select '방문 수 ≠ 연결된 카드 수', abs((select count(*) from visits) - (select count(*) from cards where visit_id is not null))
union all select '완료 아닌 기존 방문', count(*) from visits where status <> 'completed' and created_at < now() - interval '1 minute';
select '요약' as 구분, (select count(*) from venues) as 공간, (select count(*) from visits) as 방문, (select count(*) from cards where visit_id is not null) as 방문연결카드, (select count(*) from cards) as 전체카드;
select '공간 목록' as 구분, id, name from venues order by id;
select '정책' as 구분, policyname, cmd from pg_policies where schemaname = 'public' and tablename in ('cards','visits','venues','venue_requests') order by tablename, policyname;
select '카드 권한' as 구분, string_agg(privilege_type, ', ' order by privilege_type) as authenticated_권한 from information_schema.role_table_grants where table_name = 'cards' and grantee = 'authenticated';
