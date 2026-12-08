-- [B 적용 후 확인] 읽기 전용. '문제' 칸이 모두 0 이어야 정상.
select '공간 없는 구역' as 점검, count(*) as 문제 from zones where venue_id is null
union all select '공간 없는 참여 상태', count(*) from presence where venue_id is null
union all select '구역이 다른 공간 소속인 참여', count(*) from presence p join zones z on z.id = p.zone_id where z.venue_id <> p.venue_id
union all select '남의 카드가 연결된 참여', count(*) from presence p join cards c on c.id = p.card_id where c.user_id <> p.user_id;
select '요약' as 구분, (select count(*) from zones) as 구역, (select count(*) from presence) as 참여행;
select '함수' as 구분, proname, prosecdef as security_definer from pg_proc where pronamespace = 'public'::regnamespace
  and proname in ('presence_join','presence_join_v','live_now','live_now_v','live_count','live_count_v','discover_cards') order by 2;
select '제약' as 구분, conrelid::regclass::text as 테이블, conname from pg_constraint where conrelid in ('presence'::regclass, 'zones'::regclass) and contype in ('p','f','u') order by 2, 3;
