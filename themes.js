/* EMOTION MATCH — 테마 데이터 (색 토큰만 담는 모듈, 화면·서버와 분리)
   - 새 테마 추가 = THEMES 에 항목 하나 추가. 구조 코드는 건드리지 않는다.
   - 토큰은 #mt 범위 안에서만 CSS 변수로 선언된다 (EMOTION MAKER 는 영향 없음).
   - *-rgb / surf 토큰은 "r,g,b" 문자열이다. rgba(var(--ink-rgb),.5) 처럼 투명도를 바꿔 쓴다.
   - lavender 는 이번 단계에서 "현재 화면과 같은 값"이다 (화면 변화 없음). 설계서 v1 팔레트로의 교체는 다음 단계. 그 값은 target 에 적어 둔다.
   - 아직 쓰이지 않는 토큰(art1~3, grain, zdOn, zdOff, disc)은 배경 그래픽·구역 점·원판 단계에서 사용한다. */
export const DEFAULT_THEME='lavender';
export const THEMES={
  lavender:{name:'LAVENDER',tone:'light',
    bg:'#f8f4fb',bg2:'#f3f1f6',surf:'255,255,255',surfSolid:'#ffffff',
    ink:'#1b1a19',inkRgb:'27,26,25',btnInk:'#000000',onBg:'#0b0b0b',onInk:'#ffffff',
    accent:'#7b65c6',accentRgb:'120,100,255',accent2:'#c9b6ff',accent2Rgb:'201,182,255',
    ok:'#3ac47d',badge:'#e5484d',onBadge:'#ffffff',navRgb:'248,244,251',shadowRgb:'0,0,0',
    art1:'#b8a7dc',art2:'#1f1e1d',art3:'#e0643f',grain:.05,zdOn:'#e0643f',zdOff:'rgba(27,26,25,.14)',disc:'rgba(255,255,255,.5)',
    target:{bg:'#f1e9db',surface:'#f8f3e8',ink:'#1f1e1d',accent:'#7b65c6'}},
  morning:{name:'MORNING',tone:'light',
    bg:'#fbf3dc',bg2:'#f6ebc9',surf:'255,251,238',surfSolid:'#fffbee',
    ink:'#2b2417',inkRgb:'43,36,23',btnInk:'#2b2417',onBg:'#2b2417',onInk:'#fffbee',
    accent:'#c9921a',accentRgb:'201,146,26',accent2:'#f4d77a',accent2Rgb:'244,215,122',
    ok:'#8a8f4b',badge:'#d4552f',onBadge:'#ffffff',navRgb:'251,243,220',shadowRgb:'43,36,23',
    art1:'#f4d77a',art2:'#f6e7b4',art3:'#f2a65a',grain:.04,zdOn:'#c9921a',zdOff:'rgba(43,36,23,.14)',disc:'rgba(255,251,238,.6)'},
  afternoon:{name:'AFTERNOON',tone:'light',
    bg:'#f3e4d2',bg2:'#ebd5bc',surf:'251,241,228',surfSolid:'#fbf1e4',
    ink:'#2a1d17',inkRgb:'42,29,23',btnInk:'#2a1d17',onBg:'#2a1d17',onInk:'#fbf1e4',
    accent:'#c8553d',accentRgb:'200,85,61',accent2:'#e58a3c',accent2Rgb:'229,138,60',
    ok:'#8a8f4b',badge:'#c8553d',onBadge:'#ffffff',navRgb:'243,228,210',shadowRgb:'42,29,23',
    art1:'#c8553d',art2:'#e58a3c',art3:'#8a8f4b',grain:.06,zdOn:'#8a8f4b',zdOff:'rgba(42,29,23,.18)',disc:'rgba(251,241,228,.6)'},
  midnight:{name:'MIDNIGHT',tone:'dark',
    bg:'#14152b',bg2:'#0f1022',surf:'34,35,69',surfSolid:'#222345',
    ink:'#ece8f5',inkRgb:'236,232,245',btnInk:'#ece8f5',onBg:'#ece8f5',onInk:'#14152b',
    accent:'#9b7bea',accentRgb:'155,123,234',accent2:'#5b4bb5',accent2Rgb:'91,75,181',
    ok:'#6fcf97',badge:'#e5484d',onBadge:'#ffffff',navRgb:'20,21,43',shadowRgb:'0,0,0',
    art1:'#3a2d7a',art2:'#1e1e26',art3:'#9b7bea',grain:.03,zdOn:'#9b7bea',zdOff:'rgba(236,232,245,.16)',disc:'rgba(155,123,234,.18)'},
  halloween:{name:'HALLOWEEN',tone:'dark',
    bg:'#17101a',bg2:'#0d0a0e',surf:'38,26,43',surfSolid:'#261a2b',
    ink:'#f4e7d3',inkRgb:'244,231,211',btnInk:'#f4e7d3',onBg:'#e8731a',onInk:'#0d0a0e',
    accent:'#e8731a',accentRgb:'232,115,26',accent2:'#6b2e6e',accent2Rgb:'107,46,110',
    ok:'#a3b34a',badge:'#e8731a',onBadge:'#0d0a0e',navRgb:'23,16,26',shadowRgb:'0,0,0',
    art1:'#6b2e6e',art2:'#0d0a0e',art3:'#e8731a',grain:.04,zdOn:'#e8731a',zdOff:'rgba(244,231,211,.16)',disc:'rgba(232,115,26,.14)'},
  christmas:{name:'CHRISTMAS',tone:'light',
    bg:'#f5eedd',bg2:'#ebe2cb',surf:'251,246,233',surfSolid:'#fbf6e9',
    ink:'#1e2a22',inkRgb:'30,42,34',btnInk:'#1e2a22',onBg:'#1f5a3e',onInk:'#f5eedd',
    accent:'#1f5a3e',accentRgb:'31,90,62',accent2:'#8e2437',accent2Rgb:'142,36,55',
    ok:'#3a8f5f',badge:'#8e2437',onBadge:'#ffffff',navRgb:'245,238,221',shadowRgb:'30,42,34',
    art1:'#1f5a3e',art2:'#8e2437',art3:'#fbf6e9',grain:.04,zdOn:'#8e2437',zdOff:'rgba(30,42,34,.14)',disc:'rgba(251,246,233,.6)'}
};
export const THEME_IDS=Object.keys(THEMES);
export const isTheme=id=>Object.prototype.hasOwnProperty.call(THEMES,id);
// 토큰 → CSS 변수 문자열
function vars(t){
  return `--bg:${t.bg};--bg2:${t.bg2};--surf:${t.surf};--surf-solid:${t.surfSolid};`+
  `--ink:${t.ink};--ink-rgb:${t.inkRgb};--mute:rgba(${t.inkRgb},.45);--line:rgba(${t.inkRgb},.14);--btn-ink:${t.btnInk};`+
  `--on-bg:${t.onBg};--on-ink:${t.onInk};--accent:${t.accent};--accent-rgb:${t.accentRgb};--accent2:${t.accent2};--accent2-rgb:${t.accent2Rgb};`+
  `--ok:${t.ok};--badge:${t.badge};--on-badge:${t.onBadge};--nav-rgb:${t.navRgb};--shadow-rgb:${t.shadowRgb};`+
  `--art1:${t.art1};--art2:${t.art2};--art3:${t.art3};--grain:${t.grain};--zd-on:${t.zdOn};--zd-off:${t.zdOff};--disc:${t.disc}`;
}
// #mt 에만 적용되는 CSS. 기본값(data-theme 없음/잘못된 값)은 DEFAULT_THEME.
export function themeCSS(){
  return `#mt{${vars(THEMES[DEFAULT_THEME])}}`+THEME_IDS.map(id=>`#mt[data-theme="${id}"]{${vars(THEMES[id])}}`).join('');
}
// 테마 적용: 모르는 값이면 기본 테마로. 적용된 id 를 돌려준다.
export function applyTheme(el,id){
  const k=isTheme(id)?id:DEFAULT_THEME;
  el.dataset.theme=k;el.dataset.tone=THEMES[k].tone;return k;
}
