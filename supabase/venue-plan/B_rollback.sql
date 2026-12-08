-- [B 롤백] 옛 구조·옛 함수로 복구 (live.sql 원래 내용). A는 그대로 둠.
-- 사라지는 것: 전시 번호 없이 공간만 가진 참여·구역 행(신호용 임시 데이터). 감상 카드는 건드리지 않음.
begin;
delete from presence where exhibition_id is null;
alter table presence drop constraint presence_zone_id_venue_id_fkey;
alter table presence drop constraint presence_pkey;
alter table presence alter column exhibition_id set not null;
alter table presence add primary key (user_id, exhibition_id);
alter table presence drop column venue_id;
delete from zones where exhibition_id is null;
alter table zones drop constraint zones_id_venue_uq;
alter table zones alter column exhibition_id set not null;
alter table zones drop column venue_id;
alter table presence add foreign key (zone_id, exhibition_id) references zones (id, exhibition_id);
create or replace function presence_join(p_exh int, p_zone int, p_card uuid, p_share boolean, p_accept boolean, p_meet boolean)
returns void language sql security definer set search_path = public as $$
  insert into presence(user_id, exhibition_id, zone_id, card_id, share_location, accepting_requests, open_to_meet, joined_at, last_seen, left_at)
  values(auth.uid(), p_exh, p_zone, p_card, p_share, p_accept, p_meet, now(), now(), null)
  on conflict(user_id, exhibition_id) do update set
    zone_id = excluded.zone_id, card_id = excluded.card_id, share_location = excluded.share_location,
    accepting_requests = excluded.accepting_requests, open_to_meet = excluded.open_to_meet,
    joined_at = now(), last_seen = now(), left_at = null $$;
create or replace function presence_beat(p_exh int) returns void language sql security definer set search_path = public as $$
  update presence set last_seen = now() where user_id = auth.uid() and exhibition_id = p_exh and left_at is null $$;
create or replace function presence_leave(p_exh int) returns void language sql security definer set search_path = public as $$
  update presence set left_at = now() where user_id = auth.uid() and exhibition_id = p_exh $$;
create or replace function live_now(p_exh int)
returns table(user_id uuid, nickname text, zone_id int, zone_name text, card_id uuid, char_name text,
  asset int, vec jsonb, ov jsonb, keywords text[], work text, review text,
  accepting_requests boolean, open_to_meet boolean)
language sql stable security definer set search_path = public as $$
  select p.user_id, pr.nickname, p.zone_id, z.name, c.id, c.name, c.asset, c.vec, c.ov, c.keywords, c.work,
         case when c.is_public then c.review end, p.accepting_requests, p.open_to_meet
  from presence p join cards c on c.id = p.card_id left join profiles pr on pr.id = p.user_id left join zones z on z.id = p.zone_id
  where auth.uid() is not null and p.exhibition_id = p_exh and p.share_location and p.left_at is null
    and p.last_seen > now() - interval '3 minutes' and p.user_id <> auth.uid()
    and not exists(select 1 from blocks b where (b.blocker = p.user_id and b.blocked = auth.uid()) or (b.blocker = auth.uid() and b.blocked = p.user_id))
  order by p.joined_at limit 60 $$;
create or replace function live_count(p_exh int) returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from presence p where auth.uid() is not null and p.exhibition_id = p_exh and p.share_location
    and p.left_at is null and p.last_seen > now() - interval '3 minutes' $$;
drop function if exists discover_cards(int, text[], timestamptz, int);
drop function if exists live_count_v(int), live_now_v(int), presence_leave_v(int), presence_beat_v(int),
  presence_join_v(int, int, uuid, boolean, boolean, boolean);
commit;
