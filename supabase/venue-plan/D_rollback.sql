-- [D 롤백] D에서 만든 함수와 card_likes 테이블만 지움. requests/matches/messages와 그 안의 데이터는 그대로 둠.
-- 사라지는 것: 공감 기록(card_likes)
begin;
drop function if exists send_request(uuid, uuid, uuid, text);
drop function if exists respond_request(uuid, boolean);
drop function if exists cancel_request(uuid);
drop function if exists my_requests();
drop function if exists my_matches();
drop function if exists send_message(uuid, text);
drop function if exists like_count(uuid);
drop table if exists card_likes;
commit;
