-- [B] 구역·참여 상태를 공간 기준으로 전환 + LIVE/DISCOVER 조회 함수. 기존 함수는 같은 이름으로 남겨 옛 코드도 동작. 한 트랜잭션.
-- 전제: A가 먼저 적용되어 있어야 함
begin;

do $$ begin
  if to_regclass('public.venues') is null or to_regclass('public.visits') is null then raise exception 'A가 먼저 필요해요. 중단합니다.'; end if;
  if exists(select 1 from information_schema.columns where table_schema='public' and table_name in ('zones','presence') and column_name='venue_id') then
    raise exception 'zones/presence에 venue_id가 이미 있어요. 중단합니다.'; end if;
  if not exists(select 1 from pg_constraint where conname='presence_pkey' and conrelid='presence'::regclass)
     or not exists(select 1 from pg_constraint where conname='presence_zone_id_exhibition_id_fkey' and conrelid='presence'::regclass) then
    raise exception '예상한 presence 제약 이름이 달라요. 중단합니다.'; end if;
  if exists(select 1 from presence p join exhibitions e on e.id = p.exhibition_id group by p.user_id, e.venue_id having count(*) > 1) then
    raise exception '같은 사용자가 같은 공간에 중복 참여 중이에요. 중단합니다.'; end if;
end $$;

-- 1) 구역 → 공간 소속
alter table zones add column venue_id int references venues;
update zones z set venue_id = e.venue_id from exhibitions e where z.exhibition_id = e.id;
alter table zones alter column venue_id set not null;
alter table zones alter column exhibition_id drop not null;
alter table zones add constraint zones_id_venue_uq unique (id, venue_id);

-- 2) 참여 상태 → 공간 기준 (사용자당 공간 1행)
alter table presence add column venue_id int references venues;
update presence p set venue_id = e.venue_id from exhibitions e where p.exhibition_id = e.id;
alter table presence drop constraint presence_zone_id_exhibition_id_fkey;
alter table presence drop constraint presence_pkey;
alter table presence alter column venue_id set not null;
alter table presence alter column exhibition_id drop not null;
alter table presence add primary key (user_id, venue_id);
alter table presence add foreign key (zone_id, venue_id) references zones (id, venue_id);

-- 3) 새 함수 (공간 기준)
-- 참여: 카드는 '본인의 완료된 방문 카드'만 연결. 대화 신청 허용(p_accept)은 계정 설정에도 같이 반영
create function presence_join_v(p_venue int, p_zone int, p_card uuid, p_share boolean, p_accept boolean, p_meet boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception '로그인이 필요해요'; end if;
  update profiles set accepts_requests = p_accept where id = auth.uid();
  insert into presence(user_id, venue_id, zone_id, card_id, share_location, accepting_requests, open_to_meet, joined_at, last_seen, left_at)
  values(auth.uid(), p_venue, p_zone,
    (select c.id from cards c where c.id = p_card and c.user_id = auth.uid() and (c.venue_id = p_venue or c.venue_id is null)
       and (c.visit_id is null or visit_is_public(c.visit_id))),
    p_share, p_accept, p_meet, now(), now(), null)
  on conflict(user_id, venue_id) do update set
    zone_id = excluded.zone_id, card_id = excluded.card_id, share_location = excluded.share_location,
    accepting_requests = excluded.accepting_requests, open_to_meet = excluded.open_to_meet,
    joined_at = now(), last_seen = now(), left_at = null;
end $$;

create function presence_beat_v(p_venue int) returns void language sql security definer set search_path = public as $$
  update presence set last_seen = now() where user_id = auth.uid() and venue_id = p_venue and left_at is null $$;
create function presence_leave_v(p_venue int) returns void language sql security definer set search_path = public as $$
  update presence set left_at = now() where user_id = auth.uid() and venue_id = p_venue $$;

-- LIVE: 이 공간에 지금 참여 중인 사람 전체 (작품 무관)
--  · 구역 공유 꺼짐 → 구역 정보 숨김
--  · 카드 비공개 → 익명(is_anonymous=true): 닉네임·캐릭터·키워드·감정값·감상·작품 모두 숨김 (앱은 기본 캐릭터로 표시)
create function live_now_v(p_venue int)
returns table(user_id uuid, is_anonymous boolean, nickname text, zone_id int, zone_name text, card_id uuid, char_name text,
  asset int, vec jsonb, ov jsonb, keywords text[], work text, artist text, review text,
  accepting_requests boolean, open_to_meet boolean)
language sql stable security definer set search_path = public as $$
  select p.user_id, not c.is_public,
         case when c.is_public then pr.nickname end,
         case when p.share_location then p.zone_id end, case when p.share_location then z.name end,
         case when c.is_public then c.id end, case when c.is_public then c.name end,
         case when c.is_public then c.asset end, case when c.is_public then c.vec end, case when c.is_public then c.ov end,
         case when c.is_public then c.keywords end, case when c.is_public then c.work end,
         case when c.is_public then c.artist end, case when c.is_public then c.review end,
         coalesce(pr.accepts_requests, true), p.open_to_meet
  from presence p
  join cards c on c.id = p.card_id
  left join visits v on v.id = c.visit_id
  left join profiles pr on pr.id = p.user_id
  left join zones z on z.id = p.zone_id
  where auth.uid() is not null
    and p.venue_id = p_venue and p.left_at is null and p.last_seen > now() - interval '3 minutes'
    and p.user_id <> auth.uid()
    and (c.visit_id is null or (v.status = 'completed' and v.deleted_at is null))
    and not exists(select 1 from blocks b
      where (b.blocker = p.user_id and b.blocked = auth.uid()) or (b.blocker = auth.uid() and b.blocked = p.user_id))
  order by p.joined_at limit 60 $$;

create function live_count_v(p_venue int) returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from presence p
  where auth.uid() is not null and p.venue_id = p_venue and p.left_at is null and p.last_seen > now() - interval '3 minutes' $$;

-- DISCOVER: 이 공간 방문자들의 공개·완료된 감상 (방문 시점 순). 유사도 정렬은 앱에서
create function discover_cards(p_venue int, p_kw text[] default null, p_since timestamptz default null, p_limit int default 100)
returns table(card_id uuid, user_id uuid, nickname text, char_name text, asset int, vec jsonb, ov jsonb, keywords text[],
  work text, artist text, work_note text, review text, visited_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.id, c.user_id, pr.nickname, c.name, c.asset, c.vec, c.ov, c.keywords, c.work, c.artist, c.work_note, c.review, v.visited_at
  from cards c join visits v on v.id = c.visit_id left join profiles pr on pr.id = c.user_id
  where auth.uid() is not null and c.venue_id = p_venue and c.is_public and not c.is_test and c.user_id <> auth.uid()
    and v.status = 'completed' and v.deleted_at is null
    and not exists(select 1 from blocks b where (b.blocker = c.user_id and b.blocked = auth.uid()) or (b.blocker = auth.uid() and b.blocked = c.user_id))
    and (p_kw is null or c.keywords && p_kw) and (p_since is null or v.visited_at >= p_since)
  order by v.visited_at desc limit least(coalesce(p_limit, 100), 200) $$;

-- 4) 옛 함수(전시 id를 받는 것)는 새 함수로 연결 → 아직 안 바뀐 코드도 동작
create or replace function presence_join(p_exh int, p_zone int, p_card uuid, p_share boolean, p_accept boolean, p_meet boolean)
returns void language sql security definer set search_path = public as $$
  select presence_join_v((select venue_id from exhibitions where id = p_exh), p_zone, p_card, p_share, p_accept, p_meet) $$;
create or replace function presence_beat(p_exh int) returns void language sql security definer set search_path = public as $$
  select presence_beat_v((select venue_id from exhibitions where id = p_exh)) $$;
create or replace function presence_leave(p_exh int) returns void language sql security definer set search_path = public as $$
  select presence_leave_v((select venue_id from exhibitions where id = p_exh)) $$;
create or replace function live_now(p_exh int)
returns table(user_id uuid, nickname text, zone_id int, zone_name text, card_id uuid, char_name text,
  asset int, vec jsonb, ov jsonb, keywords text[], work text, review text,
  accepting_requests boolean, open_to_meet boolean)
language sql stable security definer set search_path = public as $$
  select l.user_id, l.nickname, l.zone_id, l.zone_name, l.card_id, l.char_name, l.asset, l.vec, l.ov, l.keywords, l.work, l.review,
         l.accepting_requests, l.open_to_meet
  from live_now_v((select venue_id from exhibitions where id = p_exh)) l $$;
create or replace function live_count(p_exh int) returns int language sql stable security definer set search_path = public as $$
  select live_count_v((select venue_id from exhibitions where id = p_exh)) $$;

revoke all on function presence_join_v, presence_beat_v, presence_leave_v, live_now_v, live_count_v, discover_cards from public, anon;
grant execute on function presence_join_v, presence_beat_v, presence_leave_v, live_now_v, live_count_v, discover_cards to authenticated;

commit;
