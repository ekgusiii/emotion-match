-- [0] 실제 Supabase 읽기 전용 점검. 아무것도 바꾸지 않음 (select만).
-- SQL Editor에서 통째로 Run 하면 결과 탭이 여러 개 나옵니다. 탭마다 캡처 또는 복사해서 알려주세요.

-- 1) 데이터 양
select '1 데이터 양' as 구분, 항목, 개수 from (
  select 'exhibitions' as 항목, count(*) as 개수 from exhibitions
  union all select 'zones', count(*) from zones
  union all select 'profiles', count(*) from profiles
  union all select 'cards (전체)', count(*) from cards
  union all select 'cards (로그인 사용자)', count(*) from cards where user_id is not null
  union all select 'cards (전시 없음)', count(*) from cards where user_id is not null and exhibition_id is null
  union all select 'cards (같은 사용자·전시·작품 중복)', count(*) from (
     select 1 from cards where user_id is not null group by user_id, exhibition_id, work having count(*) > 1) d
  union all select 'presence', count(*) from presence
  union all select 'requests', count(*) from requests
  union all select 'matches', count(*) from matches
  union all select 'messages', count(*) from messages) t;

-- 2) 전시 → 공간으로 바뀔 값 미리 보기 (A가 만들 공간 이름)
select '2 공간 후보' as 구분, id as 전시id, title, place, coalesce(place, title) as 생성될_공간명 from exhibitions order by id;

-- 3) 새로 만들 이름이 이미 쓰이고 있는지 (0행이어야 안전)
select '3 이름 충돌' as 구분, table_name, column_name from information_schema.columns
 where table_schema = 'public'
   and ((table_name in ('venues','visits','venue_requests')) or
        (table_name = 'cards' and column_name in ('venue_id','visit_id','artist','work_note')) or
        (table_name = 'exhibitions' and column_name = 'venue_id') or
        (table_name = 'zones' and column_name = 'venue_id') or
        (table_name = 'presence' and column_name = 'venue_id') or
        (table_name = 'profiles' and column_name = 'accepts_requests'));
select '3 함수 이름 충돌' as 구분, proname from pg_proc where pronamespace = 'public'::regnamespace
 and proname in ('start_visit','complete_visit','discard_draft','delete_my_visit','restore_my_visit','purge_deleted_visits',
                 'search_venues','rep_card','visit_is_public','presence_join_v','presence_beat_v','presence_leave_v','live_now_v','live_count_v','discover_cards','visits_guard','cards_lock_ids');

-- 4) 제약·트리거 이름 (SQL이 가정하는 이름이 실제로 있는지)
select '4 제약' as 구분, conrelid::regclass::text as 테이블, conname, contype from pg_constraint
 where conrelid in ('cards'::regclass, 'presence'::regclass, 'zones'::regclass, 'exhibitions'::regclass) and contype in ('p','u','f') order by 2, 3;
select '4 트리거' as 구분, event_object_table, trigger_name from information_schema.triggers where trigger_schema = 'public' order by 2, 3;

-- 5) RLS 켜짐 여부 + 정책 목록
select '5 RLS' as 구분, relname, relrowsecurity as rls_켜짐 from pg_class
 where relnamespace = 'public'::regnamespace and relkind = 'r' order by 2;
select '5 정책' as 구분, tablename, policyname, cmd, qual from pg_policies where schemaname = 'public' order by 2, 3;

-- 6) 권한 (anon / authenticated)
select '6 테이블 권한' as 구분, table_name, grantee, string_agg(privilege_type, ', ' order by privilege_type) as 권한
 from information_schema.role_table_grants where table_schema = 'public' and grantee in ('anon','authenticated')
 group by table_name, grantee order by 2, 3;
select '6 함수 실행 권한' as 구분, routine_name, grantee from information_schema.routine_privileges
 where routine_schema = 'public' and grantee in ('anon','authenticated','PUBLIC') order by 2, 3;

-- 7) 함수 목록과 의존성 (cards·presence·exhibitions를 쓰는 함수)
select '7 함수' as 구분, proname, prosecdef as security_definer, pg_get_function_identity_arguments(oid) as 인자 from pg_proc
 where pronamespace = 'public'::regnamespace order by 2;
select '7 의존 함수' as 구분, proname from pg_proc where pronamespace = 'public'::regnamespace
 and (prosrc ilike '%presence%' or prosrc ilike '%cards%' or prosrc ilike '%exhibition%') order by 2;
select '7 뷰' as 구분, viewname from pg_views where schemaname = 'public';

-- 8) 기본 정보
select '8 환경' as 구분, version() as 값
union all select '8 확장', string_agg(extname, ', ') from pg_extension
union all select '8 realtime 테이블', coalesce(string_agg(tablename, ', '), '없음') from pg_publication_tables where pubname = 'supabase_realtime';
