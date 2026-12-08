-- [D 적용 후 확인] 읽기 전용. 함수 7개가 나오고, '문제' 칸이 모두 0 이어야 정상.
select '함수' as 구분, proname, prosecdef as security_definer from pg_proc where pronamespace = 'public'::regnamespace
  and proname in ('send_request','respond_request','cancel_request','my_requests','my_matches','send_message','like_count') order by 2;
select '공감 테이블 RLS' as 구분, relname, relrowsecurity from pg_class where relname = 'card_likes';
select '정책' as 구분, policyname, cmd from pg_policies where tablename = 'card_likes' order by 2;
select '수락 트리거' as 구분, tgname from pg_trigger where tgrelid = 'requests'::regclass and not tgisinternal;
select '점검' as 점검, '대기 신청인데 이미 매칭 있음' as 항목, count(*) as 문제
  from requests r where r.status = 'pending' and exists(select 1 from matches m where m.request_id = r.id)
union all select '점검', '수락됐는데 매칭 없음', count(*) from requests r where r.status = 'accepted' and not exists(select 1 from matches m where m.request_id = r.id)
union all select '점검', '본인에게 보낸 신청', count(*) from requests where from_user = to_user;
select '요약' as 구분, (select count(*) from requests) as 신청, (select count(*) from matches) as 매칭, (select count(*) from messages) as 메시지, (select count(*) from card_likes) as 공감;
