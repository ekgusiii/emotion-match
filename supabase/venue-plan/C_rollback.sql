-- [C 롤백] C가 만든 것을 걷어냄. 사라지는 것: 즐겨찾기 기록, 공간 좌표값, 테스트 표시
begin;
drop function if exists nearby_venues(double precision, double precision, int);
drop table if exists venue_favorites;
alter table venues drop column if exists lat;
alter table venues drop column if exists lng;
alter table venues drop column if exists is_test;
commit;
