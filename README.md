# emotion-match

전시를 보고 느낀 감정을 입력하면, 시스템이 해석해 감정 캐릭터를 만들어 주는 서비스.

- `index.html` — EMOTION MAKER (감정 입력 → 해석 → 3D 캐릭터 자동 생성 → 선택적 수정). Three.js 3D, 젤리 기본 + 털(프리미엄 후보)
- `vendor/three-bundle.js` — Three.js 번들 (직접 올려둠, 외부 CDN 없음)
- 해석: 키워드/문장 → 감정 비율 → 특성값(기분·에너지·긴장·비어있음·뒤틀림·부드러움) → 형태·색·얼굴·움직임
- 같은 입력도 매번 다른 결과(씨앗 랜덤). 캐릭터는 값으로 저장됨 → EMOTION MATCH에서 값 거리로 유사도 계산
- 이후: LLM으로 해석 교체 가능 (서버 필요), 털 질감은 프리미엄 후보

순서: EMOTION MAKER → EMOTION MATCH → LIVE MATCHING → CAFE CONNECTION
