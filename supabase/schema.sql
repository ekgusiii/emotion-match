-- EMOTION MATCH MVP 데이터베이스 (Supabase SQL Editor 에 통째로 붙여넣어 실행)
create extension if not exists pgcrypto;

create table profiles(id uuid primary key references auth.users on delete cascade, nickname text, created_at timestamptz default now());
create table exhibitions(id serial primary key, title text not null, place text, works text[] default '{}', active boolean default true);
create table cards(
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,      -- 체험용 카드는 null
  exhibition_id int references exhibitions,
  work text, review text, keywords text[] default '{}',
  asset int, vec jsonb, ov jsonb, name text,
  is_public boolean default true,
  is_test boolean default false,                              -- true = 체험용 데이터
  created_at timestamptz default now());
create table requests(
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references auth.users on delete cascade,
  to_user uuid references auth.users on delete cascade,
  from_card uuid references cards on delete set null,
  to_card uuid references cards on delete set null,
  message text,
  status text not null default 'pending' check(status in('pending','accepted','declined','canceled')),
  created_at timestamptz default now(),
  unique(from_user,to_card));
create table matches(id uuid primary key default gen_random_uuid(), user_a uuid not null references auth.users, user_b uuid not null references auth.users, request_id uuid references requests, created_at timestamptz default now());
create table messages(id bigserial primary key, match_id uuid not null references matches on delete cascade, sender uuid not null references auth.users, body text not null check(length(body)<=1000), created_at timestamptz default now());
create table blocks(blocker uuid references auth.users on delete cascade, blocked uuid references auth.users on delete cascade, primary key(blocker,blocked));
create table reports(id bigserial primary key, reporter uuid references auth.users, target uuid, reason text, created_at timestamptz default now());

alter table profiles enable row level security; alter table exhibitions enable row level security; alter table cards enable row level security;
alter table requests enable row level security; alter table matches enable row level security; alter table messages enable row level security;
alter table blocks enable row level security; alter table reports enable row level security;

create policy "profiles read" on profiles for select using (auth.uid() is not null);
create policy "profiles own write" on profiles for all using (id=auth.uid()) with check (id=auth.uid());
create policy "exhibitions read" on exhibitions for select using (true);
create policy "cards read public or own" on cards for select using (
  user_id=auth.uid() or (is_public and not exists(select 1 from blocks b where (b.blocker=cards.user_id and b.blocked=auth.uid()) or (b.blocker=auth.uid() and b.blocked=cards.user_id))));
create policy "cards own write" on cards for all using (user_id=auth.uid() and not is_test) with check (user_id=auth.uid() and not is_test);
create policy "requests read mine" on requests for select using (from_user=auth.uid() or to_user=auth.uid());
create policy "requests send" on requests for insert with check (from_user=auth.uid() and from_user<>to_user and status='pending');
create policy "requests answer" on requests for update using (to_user=auth.uid() or from_user=auth.uid())
  with check ((to_user=auth.uid() and status in('accepted','declined')) or (from_user=auth.uid() and status='canceled'));
create policy "matches read mine" on matches for select using (user_a=auth.uid() or user_b=auth.uid());
create policy "messages read mine" on messages for select using (exists(select 1 from matches m where m.id=match_id and (m.user_a=auth.uid() or m.user_b=auth.uid())));
create policy "messages send mine" on messages for insert with check (sender=auth.uid() and exists(select 1 from matches m where m.id=match_id and (m.user_a=auth.uid() or m.user_b=auth.uid())));
create policy "blocks own" on blocks for all using (blocker=auth.uid()) with check (blocker=auth.uid());
create policy "reports send" on reports for insert with check (reporter=auth.uid());

-- 수락되면 매칭을 자동으로 만든다
create function on_request_accepted() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.status='accepted' and old.status='pending' then
    insert into matches(user_a,user_b,request_id) values(new.from_user,new.to_user,new.id);
  end if;
  return new;
end $$;
create trigger trg_request_accepted after update on requests for each row execute function on_request_accepted();

-- 새 가입자에게 프로필을 만든다
create function on_user_created() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into profiles(id) values(new.id); return new; end $$;
create trigger trg_user_created after insert on auth.users for each row execute function on_user_created();

-- 실시간 알림 대상
alter publication supabase_realtime add table requests, matches, messages;

-- 임시 전시 (실제 전시가 정해지면 교체)
insert into exhibitions(title,place,works) values
 ('(임시) 빛과 시간 전','전시장 A',array['빛의 방','잠긴 정원','물이 되는 시간','낡은 의자','흐르는 벽']);
