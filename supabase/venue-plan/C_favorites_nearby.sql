-- [C] 공간 좌표(주변 추천) · 테스트 공간 구분 · 즐겨찾기. 추가형: 기존 행은 지우지 않음. 한 트랜잭션.
-- 전제: A가 먼저 적용되어 있어야 함
begin;

do $$ begin
  if to_regclass('public.venues') is null then raise exception 'A가 먼저 필요해요. 중단합니다.'; end if;
  if to_regclass('public.venue_favorites') is not null
     or exists(select 1 from information_schema.columns where table_schema='public' and table_name='venues' and column_name in ('lat','lng','is_test')) then
    raise exception 'C 항목이 이미 있어요. 중단합니다.'; end if;
end $$;

-- 1) 좌표(비어 있어도 됨)와 테스트 공간 표시. 좌표가 있는 실제 공간만 주변 추천에 나옴
alter table venues add column lat double precision check (lat between -90 and 90);
alter table venues add column lng double precision check (lng between -180 and 180);
alter table venues add column is_test boolean not null default false;
update venues set is_test = true where lower(name) = lower('전시장 A');

-- 2) 즐겨찾기: 본인 것만 읽고 쓰고 지움
create table venue_favorites(
  user_id uuid not null references auth.users on delete cascade,
  venue_id int not null references venues on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, venue_id));
create index venue_favorites_user_idx on venue_favorites (user_id, created_at desc);
alter table venue_favorites enable row level security;
create policy "fav own read" on venue_favorites for select using (user_id = auth.uid());
create policy "fav own insert" on venue_favorites for insert with check (user_id = auth.uid());
create policy "fav own delete" on venue_favorites for delete using (user_id = auth.uid());
grant select, insert, delete on venue_favorites to authenticated;

-- 3) 주변 공간: 사용자의 위치는 저장하지 않고 계산에만 씀. 거리순, 좌표 있는 실제 공간만
create function nearby_venues(p_lat double precision, p_lng double precision, p_limit int default 5)
returns table(id int, name text, area text, distance_m int)
language sql stable set search_path = public as $$
  select v.id, v.name, v.area,
         round(6371000 * 2 * asin(sqrt(
           power(sin(radians(v.lat - p_lat) / 2), 2) +
           cos(radians(p_lat)) * cos(radians(v.lat)) * power(sin(radians(v.lng - p_lng) / 2), 2))))::int as distance_m
  from venues v
  where v.active and not v.is_test and v.lat is not null and v.lng is not null
    and p_lat between -90 and 90 and p_lng between -180 and 180
  order by distance_m limit least(coalesce(p_limit, 5), 20) $$;
grant execute on function nearby_venues to anon, authenticated;

commit;
