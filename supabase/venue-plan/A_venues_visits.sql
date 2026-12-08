-- [A] 공간(venue) · 방문(visit) 구조 추가. 추가형: 기존 행·컬럼은 지우지 않음. 전체가 한 트랜잭션.
begin;

-- 0) 안전장치: 가정과 다르면 아무것도 바꾸지 않고 멈춤
do $$ begin
  if to_regclass('public.venues') is not null or to_regclass('public.visits') is not null or to_regclass('public.venue_requests') is not null then
    raise exception 'venues/visits/venue_requests가 이미 있어요. 중단합니다.'; end if;
  if exists(select 1 from information_schema.columns where table_schema='public' and table_name='cards' and column_name in ('venue_id','visit_id','artist','work_note')) then
    raise exception 'cards에 새 컬럼 이름이 이미 있어요. 중단합니다.'; end if;
  if not exists(select 1 from pg_policies where schemaname='public' and tablename='cards' and policyname='cards read public or own') then
    raise exception '예상한 cards 읽기 정책이 없어요. 중단합니다.'; end if;
end $$;

-- 1) 공간 목록 (운영자 등록) / 추가 요청
create table venues(
  id serial primary key,
  name text not null,
  area text,
  aliases text[] not null default '{}',
  parent_id int references venues,
  active boolean not null default true,
  created_at timestamptz not null default now());
create unique index venues_name_uq on venues (lower(name));

create table venue_requests(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  area text check (char_length(area) <= 80),
  note text check (char_length(note) <= 300),
  status text not null default 'pending' check (status in ('pending','added','rejected')),
  created_at timestamptz not null default now());
create unique index venue_requests_pending_uq on venue_requests (user_id, lower(name)) where status = 'pending';

-- 2) 방문 기록: 임시(draft) → 완료(completed). 사용자당 공간별 임시 기록은 1개
create table visits(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  venue_id int not null references venues,
  status text not null default 'draft' check (status in ('draft','completed')),
  visited_at timestamptz not null default now(),
  completed_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  unique (id, venue_id));
create unique index visits_one_draft_uq on visits (user_id, venue_id) where status = 'draft';
create index visits_user_idx on visits (user_id, visited_at desc);
create index visits_venue_idx on visits (venue_id, visited_at desc);

-- 3) 대화 신청 허용 (계정 단위 설정. LIVE·DISCOVER 공통)
alter table profiles add column accepts_requests boolean not null default true;

-- 4) 기존 전시 → 공간 연결 (전시의 place 이름으로 공간 생성)
alter table exhibitions add column venue_id int references venues;
insert into venues(name)
  select distinct on (lower(coalesce(place, title))) coalesce(place, title) from exhibitions
  on conflict (lower(name)) do nothing;
update exhibitions e set venue_id = v.id from venues v where lower(v.name) = lower(coalesce(e.place, e.title));

-- 5) 카드: 공간·방문·선택 정보. 기존 카드는 '완료된 방문' 1개씩 연결
alter table cards add column venue_id int references venues;
alter table cards add column visit_id uuid;
alter table cards add column artist text;
alter table cards add column work_note text;
update cards c set venue_id = e.venue_id from exhibitions e where c.exhibition_id = e.id;
update cards set visit_id = gen_random_uuid() where user_id is not null and venue_id is not null;
insert into visits(id, user_id, venue_id, status, visited_at, completed_at, created_at)
  select visit_id, user_id, venue_id, 'completed', created_at, created_at, created_at from cards where visit_id is not null;
alter table cards add constraint cards_visit_fk foreign key (visit_id, venue_id) references visits (id, venue_id) on delete cascade;
alter table cards add constraint cards_visit_uq unique (visit_id);
create index cards_venue_idx on cards (venue_id, created_at desc);
alter table cards drop constraint if exists cards_one_per_work;      -- 작품은 선택 정보

-- 6) 수정 규칙 (트리거)
create function cards_lock_ids() returns trigger language plpgsql as $$
begin
  if old.visit_id is not null and (new.visit_id is distinct from old.visit_id or new.venue_id is distinct from old.venue_id or new.user_id is distinct from old.user_id) then
    raise exception '방문·공간·작성자 정보는 바꿀 수 없어요'; end if;
  return new;
end $$;
create trigger trg_cards_lock before update on cards for each row execute function cards_lock_ids();

create function visits_guard() returns trigger language plpgsql as $$
begin
  if new.id <> old.id or new.user_id <> old.user_id or new.venue_id <> old.venue_id or new.visited_at <> old.visited_at or new.created_at <> old.created_at then
    raise exception '방문 ID·작성자·공간·방문 시각은 바꿀 수 없어요'; end if;
  if old.status = 'completed' and (new.status <> 'completed' or new.completed_at is distinct from old.completed_at) then
    raise exception '완료된 방문 기록은 바꿀 수 없어요'; end if;
  if old.status = 'draft' and new.status = 'completed' then
    if not exists(select 1 from cards c where c.visit_id = new.id and c.asset is not null
        and (nullif(trim(coalesce(c.review,'')), '') is not null or coalesce(array_length(c.keywords,1),0) > 0)) then
      raise exception '감상(또는 감정 키워드)과 캐릭터가 있어야 완료할 수 있어요'; end if;
    new.completed_at := now();
  end if;
  return new;
end $$;
create trigger trg_visits_guard before update on visits for each row execute function visits_guard();

-- 7) 권한: 방문 기록은 직접 쓰지 못하고 아래 함수로만 다룸. 카드 직접 삭제도 막음
create function visit_is_public(v uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from visits where id = v and status = 'completed' and deleted_at is null) $$;

alter table venues enable row level security;
alter table venue_requests enable row level security;
alter table visits enable row level security;
create policy "venues read" on venues for select using (true);
create policy "venue_requests own read" on venue_requests for select using (user_id = auth.uid());
create policy "venue_requests own insert" on venue_requests for insert with check (user_id = auth.uid() and status = 'pending');
create policy "visits own read" on visits for select using (user_id = auth.uid());
grant select on venues to anon, authenticated;
grant select, insert on venue_requests to authenticated;
grant select on visits to authenticated;

drop policy "cards read public or own" on cards;
create policy "cards read public or own" on cards for select using (
  user_id = auth.uid() or (is_public and (visit_id is null or visit_is_public(visit_id))
    and not exists(select 1 from blocks b where (b.blocker = cards.user_id and b.blocked = auth.uid()) or (b.blocker = auth.uid() and b.blocked = cards.user_id))));
revoke delete on cards from authenticated;

-- 8) 방문 함수
create function start_visit(p_venue int) returns uuid language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if auth.uid() is null then raise exception '로그인이 필요해요'; end if;
  if not exists(select 1 from venues where id = p_venue and active) then raise exception '등록되지 않은 공간이에요'; end if;
  select id into v from visits where user_id = auth.uid() and venue_id = p_venue and status = 'draft';
  if v is null then insert into visits(user_id, venue_id) values(auth.uid(), p_venue) returning id into v; end if;
  return v;   -- 작성 중인 임시 기록이 있으면 그 기록을 이어서, 없으면 새 방문 ID
end $$;

create function complete_visit(p_visit uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update visits set status = 'completed' where id = p_visit and user_id = auth.uid() and status = 'draft';
  if not found then raise exception '완료할 수 있는 임시 기록이 없어요'; end if;
end $$;

create function discard_draft(p_visit uuid) returns void language sql security definer set search_path = public as $$
  delete from visits where id = p_visit and user_id = auth.uid() and status = 'draft' $$;

-- 삭제 요청: 기본은 즉시 비공개 + 30일 뒤 영구 삭제(그 전엔 복구 가능). p_now=true면 즉시 영구 삭제
create function delete_my_visit(p_visit uuid, p_now boolean default false) returns void language plpgsql security definer set search_path = public as $$
begin
  if p_now then delete from visits where id = p_visit and user_id = auth.uid();
  else update visits set deleted_at = now() where id = p_visit and user_id = auth.uid() and status = 'completed' and deleted_at is null;
  end if;
end $$;
create function restore_my_visit(p_visit uuid) returns void language sql security definer set search_path = public as $$
  update visits set deleted_at = null where id = p_visit and user_id = auth.uid() and deleted_at > now() - interval '30 days' $$;
create function purge_deleted_visits() returns int language sql security definer set search_path = public as $$
  with d as (delete from visits where deleted_at < now() - interval '30 days' returning 1) select count(*)::int from d $$;

revoke all on function visit_is_public, start_visit, complete_visit, discard_draft, delete_my_visit, restore_my_visit, purge_deleted_visits from public, anon;
grant execute on function visit_is_public, start_visit, complete_visit, discard_draft, delete_my_visit, restore_my_visit to authenticated;
-- purge_deleted_visits 는 운영자(SQL Editor)만 실행

-- 9) 공간 검색 / 대표 캐릭터 (공개 카드 중 방문 시각이 가장 최근. 본인은 공개 카드가 없으면 가장 최근 카드)
create function search_venues(q text) returns table(id int, name text, area text)
language sql stable set search_path = public as $$
  select v.id, v.name, v.area from venues v
  where v.active and (coalesce(trim(q),'') = ''
    or position(lower(trim(q)) in lower(v.name)) > 0
    or exists(select 1 from unnest(v.aliases) a where position(lower(trim(q)) in lower(a)) > 0))
  order by v.name limit 20 $$;
grant execute on function search_venues to anon, authenticated;

create function rep_card(p_user uuid) returns table(card_id uuid, asset int, ov jsonb, vec jsonb, name text, visited_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.id, c.asset, c.ov, c.vec, c.name, v.visited_at
  from cards c join visits v on v.id = c.visit_id
  where auth.uid() is not null and c.user_id = p_user and v.status = 'completed' and v.deleted_at is null and not c.is_test
    and (c.is_public or p_user = auth.uid())
    and (p_user = auth.uid() or not exists(select 1 from blocks b where (b.blocker = p_user and b.blocked = auth.uid()) or (b.blocker = auth.uid() and b.blocked = p_user)))
  order by c.is_public desc, v.visited_at desc, c.created_at desc limit 1 $$;
revoke all on function rep_card from public, anon;
grant execute on function rep_card to authenticated;

commit;
