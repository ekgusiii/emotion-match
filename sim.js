/* 체험용 유사도 점수 v0 — 이 파일만 바꾸면 계산이 바뀝니다 (화면·서버와 분리).
   정확한 측정이 아니라 비슷한 사람을 소개하기 위한 체험용 점수예요.
   가중치: 감정 구성 50 · 감정 강도 15 · 고른 키워드 25 · 글 단어 10. (같은 작품인지는 보지 않음) */
export const SIM_WEIGHTS={emotion:50,intensity:15,keywords:25,text:10};
export const SIM_NOTE='체험용 점수예요. 감정 구성 50 · 감정 강도 15 · 고른 키워드 25 · 글 속 단어 10으로 계산하고, 같은 작품인지는 보지 않아요. 상대가 공개하지 않은 정보는 쓰이지 않아요.';
const cosw=(x,y)=>{let d=0,nx=0,ny=0;for(const k of new Set([...Object.keys(x||{}),...Object.keys(y||{})])){const p=(x||{})[k]||0,q=(y||{})[k]||0;d+=p*q;nx+=p*p;ny+=q*q}return nx&&ny?d/Math.sqrt(nx*ny):0};
const toks=t=>new Set(((t||'').match(/[가-힣]{2,}/g)||[]).map(s=>s.slice(0,2)));
const kset=u=>new Set(u.kws&&u.kws.length?u.kws:Object.keys(u.w||{}));
export function simScore(m,u){
  const W=SIM_WEIGHTS;
  const emo=cosw(m.w,u.w);
  const inten=Math.max(0,1-Math.abs((m.int||0)-(u.int||0)));
  const A=kset(m),B=kset(u);let inter=0;A.forEach(x=>{if(B.has(x))inter++});const uni=new Set([...A,...B]).size;const kw=uni?inter/uni:0;
  const ta=toks(m.text),tb=toks(u.text);let ov=0;ta.forEach(x=>{if(tb.has(x))ov++});const tj=ta.size&&tb.size?Math.min(1,ov/Math.min(ta.size,tb.size)*1.6):0;
  return Math.round(W.emotion*emo+W.intensity*inten+W.keywords*kw+W.text*tj);
}
