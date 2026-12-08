-- 2-1. 작품별 카드 구조 준비 (cards 테이블에 추가만 함)

-- ① 안전 점검: 같은 (사용자, 전시, 작품) 카드가 둘 이상이면 여기서 멈추고 아무것도 바꾸지 않음
do $$
begin
  if exists (
    select 1 from cards where user_id is not null
    group by user_id, exhibition_id, work having count(*) > 1
  ) then
    raise exception '중복 카드가 있어 중단합니다. 먼저 알려주세요.';
  end if;
end $$;

-- ② 수정 시각 (프로필 대표 캐릭터 = 가장 최근에 만든·고친 카드)
alter table cards add column updated_at timestamptz not null default now();
update cards set updated_at = created_at;

create function cards_touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger trg_cards_touch before update on cards
  for each row execute function cards_touch();

-- ③ 작품당 카드 1개 (같은 작품을 다시 올리면 덮어쓰기 가능)
alter table cards add constraint cards_one_per_work
  unique (user_id, exhibition_id, work);

-- 롤백 (필요할 때만):
-- alter table cards drop constraint cards_one_per_work;
-- drop trigger trg_cards_touch on cards;
-- drop function cards_touch();
-- alter table cards drop column updated_at;
