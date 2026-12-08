-- [D] 대화 신청 · 수락 · 채팅 · 공감 서버 연결 (추가형: 기존 테이블·데이터·정책은 건드리지 않음)
-- 새로 생기는 것: card_likes 테이블, send_request / respond_request / cancel_request / my_requests / my_matches / send_message / like_count 함수
-- 기존 requests·matches·messages 테이블과 수락 시 매칭 자동 생성 트리거(trg_request_accepted)를 그대로 씀
begin;

-- 0) 점검: 이미 있으면 중단
do $$ begin
  if to_regclass('public.card_likes') is not null then raise exception 'card_likes가 이미 있어요. 중단합니다.'; end if;
  if to_regclass('public.requests') is null or to_regclass('public.matches') is null or to_regclass('public.messages') is null then
    raise exception 'requests/matches/messages가 없어요. 중단합니다.'; end if;
end $$;

-- 1) 공감: 내가 누른 것만 읽기·쓰기·삭제
create table card_likes(
  user_id uuid not null references auth.users on delete cascade,
  card_id uuid not null references cards on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, card_id));
create index card_likes_card_idx on card_likes (card_id);
alter table card_likes enable row level security;
create policy "card_likes own read" on card_likes for select using (user_id = auth.uid());
create policy "card_likes own insert" on card_likes for insert with check (user_id = auth.uid());
create policy "card_likes own delete" on card_likes for delete using (user_id = auth.uid());
grant select, insert, delete on card_likes to authenticated;

-- 2) 대화 신청 보내기
--  · 본인 제외, 서로 차단 없음, 상대가 신청을 받는 상태, 이미 진행 중/연결된 사이 아님
--  · 거절당한 상대에게는 7일 동안 다시 보낼 수 없음, 보낸 대기 신청은 최대 20건
create function send_request(p_to_user uuid, p_to_card uuid default null, p_from_card uuid default null, p_message text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); rid uuid; msg text := nullif(btrim(coalesce(p_message, '')), '');
begin
  if me is null then raise exception '로그인이 필요해요.'; end if;
  if p_to_user is null or p_to_user = me then raise exception '나에게는 신청할 수 없어요.'; end if;
  if msg is not null and length(msg) > 200 then raise exception '메시지는 200자까지예요.'; end if;
  if exists(select 1 from blocks b where (b.blocker = p_to_user and b.blocked = me) or (b.blocker = me and b.blocked = p_to_user)) then
    raise exception '신청할 수 없는 상대예요.'; end if;
  if not coalesce((select accepts_requests from profiles where id = p_to_user), true) then
    raise exception '지금은 대화 신청을 받지 않는 사람이에요.'; end if;
  if exists(select 1 from matches m where (m.user_a = me and m.user_b = p_to_user) or (m.user_a = p_to_user and m.user_b = me)) then
    raise exception '이미 대화가 열려 있어요.'; end if;
  if exists(select 1 from requests r where r.status = 'pending'
      and ((r.from_user = me and r.to_user = p_to_user) or (r.from_user = p_to_user and r.to_user = me))) then
    raise exception '이미 신청이 진행 중이에요.'; end if;
  if exists(select 1 from requests r where r.status = 'declined' and r.from_user = me and r.to_user = p_to_user
      and r.created_at > now() - interval '7 days') then
    raise exception '상대가 거절한 신청이에요. 나중에 다시 해볼 수 있어요.'; end if;
  if (select count(*) from requests r where r.from_user = me and r.status = 'pending') >= 20 then
    raise exception '대기 중인 신청이 너무 많아요.'; end if;
  if p_from_card is not null and not exists(select 1 from cards c where c.id = p_from_card and c.user_id = me) then p_from_card := null; end if;
  if p_to_card is not null and not exists(select 1 from cards c where c.id = p_to_card and c.user_id = p_to_user) then p_to_card := null; end if;
  insert into requests(from_user, to_user, from_card, to_card, message, status)
  values (me, p_to_user, p_from_card, p_to_card, msg, 'pending')
  on conflict (from_user, to_card) do update set status = 'pending', message = excluded.message, created_at = now()
    where requests.status in ('declined', 'canceled')
  returning id into rid;
  if rid is null then raise exception '이미 신청한 카드예요.'; end if;
  return rid;
end $$;

-- 3) 받은 신청에 답하기 (수락하면 매칭이 자동 생성되고 매칭 id를 돌려줌)
create function respond_request(p_request uuid, p_accept boolean) returns uuid
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); mid uuid;
begin
  if me is null then raise exception '로그인이 필요해요.'; end if;
  update requests set status = case when p_accept then 'accepted' else 'declined' end
   where id = p_request and to_user = me and status = 'pending';
  if not found then raise exception '답할 수 있는 신청이 아니에요.'; end if;
  if p_accept then select m.id into mid from matches m where m.request_id = p_request; end if;
  return mid;
end $$;

-- 4) 내가 보낸 대기 신청 취소
create function cancel_request(p_request uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception '로그인이 필요해요.'; end if;
  update requests set status = 'canceled' where id = p_request and from_user = auth.uid() and status = 'pending';
  if not found then raise exception '취소할 수 있는 신청이 아니에요.'; end if;
end $$;

-- 5) 내 신청 목록 (받은 것·보낸 것). 상대의 비공개 카드는 익명으로, 수락된 뒤에는 닉네임 공개
create function my_requests()
returns table(request_id uuid, direction text, status text, created_at timestamptz, message text, other_user uuid,
  is_anonymous boolean, nickname text, char_name text, asset int, vec jsonb, ov jsonb, keywords text[], work text, review text, match_id uuid)
language sql stable security definer set search_path = public as $$
  select r.id, case when r.to_user = auth.uid() then 'in' else 'out' end, r.status, r.created_at, r.message, o.uid,
         (c.id is null and r.status <> 'accepted'),
         case when c.id is not null or r.status = 'accepted' then pr.nickname end,
         c.name, c.asset, c.vec, c.ov, c.keywords, c.work, c.review,
         (select m.id from matches m where m.request_id = r.id)
  from requests r
  cross join lateral (select case when r.to_user = auth.uid() then r.from_user else r.to_user end as uid) o
  left join profiles pr on pr.id = o.uid
  left join lateral (
    select cc.* from cards cc
    where cc.user_id = o.uid and cc.is_public and not cc.is_test
      and (cc.visit_id is null or exists(select 1 from visits v where v.id = cc.visit_id and v.status = 'completed' and v.deleted_at is null))
    order by (cc.id = case when r.to_user = auth.uid() then r.from_card else r.to_card end) desc nulls last, cc.created_at desc
    limit 1) c on true
  where auth.uid() is not null and (r.from_user = auth.uid() or r.to_user = auth.uid()) and r.status <> 'canceled'
    and not exists(select 1 from blocks b where (b.blocker = o.uid and b.blocked = auth.uid()) or (b.blocker = auth.uid() and b.blocked = o.uid))
  order by r.created_at desc limit 100 $$;

-- 6) 내 대화방 목록 (마지막 메시지 포함). 상대 카드가 비공개면 캐릭터는 비워서 보냄(앱은 기본 캐릭터로 표시)
create function my_matches()
returns table(match_id uuid, other_user uuid, nickname text, char_name text, asset int, vec jsonb, ov jsonb, keywords text[],
  created_at timestamptz, last_body text, last_at timestamptz)
language sql stable security definer set search_path = public as $$
  select m.id, o.uid, pr.nickname, c.name, c.asset, c.vec, c.ov, c.keywords, m.created_at, lm.body, lm.created_at
  from matches m
  cross join lateral (select case when m.user_a = auth.uid() then m.user_b else m.user_a end as uid) o
  left join profiles pr on pr.id = o.uid
  left join lateral (
    select cc.* from cards cc where cc.user_id = o.uid and cc.is_public and not cc.is_test
    order by cc.created_at desc limit 1) c on true
  left join lateral (select body, created_at from messages ms where ms.match_id = m.id order by ms.id desc limit 1) lm on true
  where auth.uid() is not null and (m.user_a = auth.uid() or m.user_b = auth.uid())
    and not exists(select 1 from blocks b where (b.blocker = o.uid and b.blocked = auth.uid()) or (b.blocker = auth.uid() and b.blocked = o.uid))
  order by coalesce(lm.created_at, m.created_at) desc limit 100 $$;

-- 7) 메시지 보내기 (대화방 참여자만, 차단·빈 글·1000자 초과 막음)
create function send_message(p_match uuid, p_body text) returns bigint
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); mm matches; other uuid; body text := btrim(coalesce(p_body, '')); mid bigint;
begin
  if me is null then raise exception '로그인이 필요해요.'; end if;
  select * into mm from matches where id = p_match and (user_a = me or user_b = me);
  if not found then raise exception '대화방을 찾을 수 없어요.'; end if;
  other := case when mm.user_a = me then mm.user_b else mm.user_a end;
  if exists(select 1 from blocks b where (b.blocker = other and b.blocked = me) or (b.blocker = me and b.blocked = other)) then
    raise exception '메시지를 보낼 수 없어요.'; end if;
  if length(body) = 0 then raise exception '내용을 입력해주세요.'; end if;
  if length(body) > 1000 then raise exception '메시지는 1000자까지예요.'; end if;
  insert into messages(match_id, sender, body) values (p_match, me, body) returning id into mid;
  return mid;
end $$;

-- 8) 내 카드가 받은 공감 수 (누가 눌렀는지는 알려주지 않음)
create function like_count(p_card uuid) returns int language sql stable security definer set search_path = public as $$
  select case when exists(select 1 from cards c where c.id = p_card and c.user_id = auth.uid())
              then (select count(*)::int from card_likes l where l.card_id = p_card) else null end $$;

revoke all on function send_request, respond_request, cancel_request, my_requests, my_matches, send_message, like_count from public, anon;
grant execute on function send_request, respond_request, cancel_request, my_requests, my_matches, send_message, like_count to authenticated;

commit;
