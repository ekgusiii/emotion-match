-- [A 롤백] A가 만든 것을 걷어냄. 기존 컬럼(work, exhibition_id 등)과 기존 카드 내용은 그대로 남아 있음.
-- 사라지는 것: A 이후 생긴 방문 기록·임시 기록·공간 목록·공간 추가 요청·대화 신청 허용 설정값
begin;
drop policy "cards read public or own" on cards;
create policy "cards read public or own" on cards for select using (
  user_id=auth.uid() or (is_public and not exists(select 1 from blocks b where (b.blocker=cards.user_id and b.blocked=auth.uid()) or (b.blocker=auth.uid() and b.blocked=cards.user_id))));
drop function if exists rep_card(uuid), search_venues(text);
drop function if exists purge_deleted_visits(), restore_my_visit(uuid), delete_my_visit(uuid, boolean), discard_draft(uuid),
  complete_visit(uuid), start_visit(int), visit_is_public(uuid);
grant delete on cards to authenticated;
drop trigger if exists trg_cards_lock on cards; drop function if exists cards_lock_ids();
alter table cards drop constraint if exists cards_visit_uq;
alter table cards drop constraint if exists cards_visit_fk;
drop table if exists visits;
drop table if exists venue_requests;
drop index if exists cards_venue_idx;
alter table cards drop column if exists work_note, drop column if exists artist, drop column if exists visit_id, drop column if exists venue_id;
alter table exhibitions drop column if exists venue_id;
alter table profiles drop column if exists accepts_requests;
drop table if exists venues;
drop function if exists visits_guard();
-- 작품당 1카드 제약 복구 (A 이후 같은 작품 카드가 2장 이상 생겼다면 여기서 실패하고 전체가 취소됨 → 그 카드를 먼저 정리)
alter table cards add constraint cards_one_per_work unique (user_id, exhibition_id, work);
commit;
