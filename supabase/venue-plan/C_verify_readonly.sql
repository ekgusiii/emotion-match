-- [C 적용 후 확인] 읽기 전용
select '열' as 구분, column_name, data_type from information_schema.columns where table_schema='public' and table_name='venues' and column_name in ('lat','lng','is_test');
select '정책' as 구분, policyname, cmd from pg_policies where schemaname='public' and tablename='venue_favorites';
select '공간' as 구분, id, name, is_test, lat, lng from venues order by id;
select '함수' as 구분, proname from pg_proc where pronamespace='public'::regnamespace and proname='nearby_venues';
