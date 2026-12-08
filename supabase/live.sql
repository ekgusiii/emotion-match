-- EMOTION MATCH: LIVE MATCHING용 구역 + 참여 상태 (SQL Editor에 통째로 붙여넣고 Run)

create table zones(
  id serial primary key,
  exhibition_id int not null references exhibitions on delete cascade,
  name text not null,
  sort int default 0,
  active boolean default true,
  layout jsonb,
  qr_token text unique,
  unique(id, exhibition_id));

create table presence(
  user_id uuid not null references auth.users on delete cascade,
  exhibition_id int not null references exhibitions on delete cascade,
  zone_id int,
  card_id uuid references cards on delete set null,
  share_location boolean not null default false,
  accepting_requests boolean not null default true,
  open_to_meet boolean not null default false,
  checkin_method text not null default 'manual' check(checkin_method in('manual','qr')),
  joined_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  left_at timestamptz,
  primary key(user_id, exhibition_id),
  foreign key(zone_id, exhibition_id) references zones(id, exhibition_id));

alter table zones enable row level security;
alter table presence enable row level security;
create policy "zones read" on zones for select using (true);
create policy "presence own read" on presence for select using (user_id = auth.uid());
create policy "presence own update" on presence for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid()
    and (card_id is null or exists(select 1 from cards c where c.id = card_id and c.user_id = auth.uid())));

create function presence_join(p_exh int, p_zone int, p_card uuid, p_share boolean, p_accept boolean, p_meet boolean)
returns void language sql security definer set search_path = public as $$
  insert into presence(user_id, exhibition_id, zone_id, card_id, share_location, accepting_requests, open_to_meet, joined_at, last_seen, left_at)
  values(auth.uid(), p_exh, p_zone, p_card, p_share, p_accept, p_meet, now(), now(), null)
  on conflict(user_id, exhibition_id) do update set
    zone_id = excluded.zone_id, card_id = excluded.card_id, share_location = excluded.share_location,
    accepting_requests = excluded.accepting_requests, open_to_meet = excluded.open_to_meet,
    joined_at = now(), last_seen = now(), left_at = null $$;

create function presence_beat(p_exh int) returns void language sql security definer set search_path = public as $$
  update presence set last_seen = now() where user_id = auth.uid() and exhibition_id = p_exh and left_at is null $$;

create function presence_leave(p_exh int) returns void language sql security definer set search_path = public as $$
  update presence set left_at = now() where user_id = auth.uid() and exhibition_id = p_exh $$;

create function live_now(p_exh int)
returns table(user_id uuid, nickname text, zone_id int, zone_name text, card_id uuid, char_name text,
  asset int, vec jsonb, ov jsonb, keywords text[], work text, review text,
  accepting_requests boolean, open_to_meet boolean)
language sql stable security definer set search_path = public as $$
  select p.user_id, pr.nickname, p.zone_id, z.name, c.id, c.name, c.asset, c.vec, c.ov, c.keywords, c.work,
         case when c.is_public then c.review end,
         p.accepting_requests, p.open_to_meet
  from presence p
  join cards c on c.id = p.card_id
  left join profiles pr on pr.id = p.user_id
  left join zones z on z.id = p.zone_id
  where auth.uid() is not null
    and p.exhibition_id = p_exh
    and p.share_location and p.left_at is null
    and p.last_seen > now() - interval '3 minutes'
    and p.user_id <> auth.uid()
    and not exists(select 1 from blocks b
      where (b.blocker = p.user_id and b.blocked = auth.uid()) or (b.blocker = auth.uid() and b.blocked = p.user_id))
  order by p.joined_at limit 60 $$;

create function live_count(p_exh int) returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from presence p
  where auth.uid() is not null and p.exhibition_id = p_exh and p.share_location
    and p.left_at is null and p.last_seen > now() - interval '3 minutes' $$;

revoke all on function presence_join, presence_beat, presence_leave, live_now, live_count from public, anon;
grant execute on function presence_join, presence_beat, presence_leave, live_now, live_count to authenticated;
grant select on zones to anon, authenticated;
grant select on presence to authenticated;
grant update(zone_id, card_id, share_location, accepting_requests, open_to_meet, checkin_method) on presence to authenticated;

insert into zones(exhibition_id, name, sort)
select e.id, z.n, z.s from exhibitions e, (values('입구',1),('중앙홀',2),('전시실',3),('로비',4)) z(n,s)
where e.title like '(임시)%';
