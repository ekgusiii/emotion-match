# emotion-match

전시를 보고 느낀 감정을 입력하면, 시스템이 해석해 감정 캐릭터를 만들어 주는 서비스.

- `index.html` — EMOTION MAKER (감정 입력 → 해석 → 3D 캐릭터 자동 생성 → 선택적 수정). Three.js 3D, 젤리 기본 + 털(프리미엄 후보)
- `vendor/three-bundle.js` — Three.js 번들 (직접 올려둠, 외부 CDN 없음)
- 해석: 키워드/문장 → 감정 비율 → 특성값(기분·에너지·긴장·비어있음·뒤틀림·부드러움) → 형태·색·얼굴·움직임
- 같은 입력도 매번 다른 결과(씨앗 랜덤). 캐릭터는 값으로 저장됨 → EMOTION MATCH에서 값 거리로 유사도 계산
- 이후: LLM으로 해석 교체 가능 (서버 필요), 털 질감은 프리미엄 후보

순서: EMOTION MAKER → EMOTION MATCH → LIVE MATCHING → CAFE CONNECTION

## 캐릭터 에셋
`assets/character_01~06.png` 는 확정된 원본 이미지이며 수정하지 않는다. `index.html` 의 `CHARS` 표에서 감정 → 캐릭터를 고른다. (`vendor/three-bundle.js` 는 더 이상 쓰지 않는다.)

## 화면 구조 (하단 내비 3개)
`LIVE / 대화 / MY`. LIVE 안에서 `LIVE MATCHING | DISCOVER` 를 전환한다 (기본은 LIVE MATCHING).
- EMOTION MAKER 에서 캐릭터를 만들고 `LIVE에서 사람 만나기` 를 누르면, 저장이 성공한 경우에만 LIVE MATCHING 으로 이동한다 (로그인·닉네임이 필요하면 그 뒤에 바로 이어진다).
- 대화: 수락된 대화 / 받은 신청 / 보낸 신청 → 1:1 채팅 → 만남 정하기. 지금은 체험용(목업) 데이터다.
- MY: 내 캐릭터, 내 감상 기록, 공개·개인정보 설정, 계정.
- LIVE 원형 배치: 각도 = 구역, 거리는 고정 띠(유사도와 무관), 감정 유사도는 캐릭터 크기·선명도로만 표현한다.

## EMOTION MATCH (체험용)
`match.js`: 감상 남기기 / LIVE MATCHING / DISCOVER / 대화 신청 / 그룹 대화 / 만남 정하기. 다른 사용자는 전부 테스트 데이터이며 화면에 '체험용'으로 표시한다.
유사도 = 감정 조합 40 + 강도 15 + 감상 글 키워드 25 + 같은 작품 15 + 같은 캐릭터 5.

## 실제 다중 사용자 서비스에 필요한 것
- DB: users, characters(감정 벡터·asset), reviews(전시·작품·감상), live_pool(참여 상태·만료 시각), requests, rooms, messages, reports
- 로그인: 이메일/소셜 로그인 + 차단·신고 (만남 서비스라 필수)
- 실시간: 대기열·채팅은 WebSocket 또는 Supabase Realtime. 매칭은 서버에서 주기적으로 대기열을 묶어 2~4명 그룹 생성
- 개인정보: 대화 수락 전 닉네임·캐릭터만 공개

## Supabase 연결 (MVP 1단계)
`config.js` 에 Project URL 과 publishable 키가 있다 (공개 가능한 값). `vendor/supabase.js` 는 supabase-js 번들. 이메일 링크 로그인 + 닉네임(profiles) 까지 연결됨. 감상·카드·신청·채팅은 아직 체험용 데이터(2~5단계에서 교체).
