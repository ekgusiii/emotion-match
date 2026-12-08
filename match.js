/* EMOTION MATCH — 체험용 모의 매칭 (서버 없음)
   - 다른 사용자는 모두 테스트용 가짜 데이터이며 화면마다 '체험용'으로 표시한다.
   - 실제 다중 사용자 연결은 README 의 '실제 서비스 구조' 참고. */
import {mountAll,motionOf,defaultOv,autoFx} from './charview.js?v=1796751371';
const $=id=>document.getElementById(id);
const KEY='em_match';
const IMG=n=>`assets/cut/char_0${n}.png?v=1796751371`;
const NAMES={1:'솜뭉치',2:'젤리별',3:'이끼덩이',4:'비구름',5:'별불꽃',6:'똬리'};
const WORKS=['빛의 방','잠긴 정원','물이 되는 시간','낡은 의자','흐르는 벽'];
// 테스트용 사용자 (실제 사람이 아님)
const USERS=[
 {id:'u1',name:'하루',a:4,w:{'슬픔':1,'그리움':.5},int:.35,work:'낡은 의자',live:true,text:'낡은 의자 앞에서 오래 서 있었어요. 누가 앉았다 간 자리처럼 먹먹했어요.'},
 {id:'u2',name:'모과',a:2,w:{'아름다움':1,'편안함':.6},int:.4,work:'빛의 방',live:true,text:'빛이 천천히 번지는 게 예뻤고 이상하게 마음이 편안해졌어요.'},
 {id:'u3',name:'새벽',a:1,w:{'불안':1,'낯섦':.5},int:.8,work:'잠긴 정원',live:true,text:'잠긴 정원이 낯설고 조금 불안했어요. 안에 뭐가 있을지 모르겠어서요.'},
 {id:'u4',name:'파랑',a:5,w:{'기쁨':1,'설렘':.7},int:.8,work:'흐르는 벽',live:false,text:'벽이 흐르는 걸 보고 웃음이 났어요. 설레는 기분이 오래 갔어요.'},
 {id:'u5',name:'돌멩이',a:6,w:{'불편함':1,'혼란':.6},int:.7,work:'잠긴 정원',live:true,text:'잠긴 정원이 답답하고 불편했어요. 뭘 보라는 건지 헷갈렸어요.'},
 {id:'u6',name:'이슬',a:4,w:{'공허함':1,'슬픔':.6},int:.25,work:'물이 되는 시간',live:false,text:'물이 되는 시간 앞에서 아무것도 없는 것 같은 허전함이 들었어요.'},
 {id:'u7',name:'구름빵',a:1,w:{'그리움':1,'편안함':.5},int:.35,work:'낡은 의자',live:true,text:'낡은 의자가 옛 기억을 떠올리게 했어요. 따뜻하면서 그리웠어요.'},
 {id:'u8',name:'봄',a:2,w:{'설렘':1,'아름다움':.8},int:.75,work:'빛의 방',live:false,text:'빛의 방에 들어서자마자 두근거렸어요. 눈부시게 아름다웠어요.'},
 {id:'u9',name:'이끼',a:3,w:{'낯섦':1,'혼란':.5},int:.5,work:'흐르는 벽',live:true,text:'흐르는 벽이 신기하고 생소했어요. 설명하기 어려운 기분이에요.'},
 {id:'u10',name:'불꽃',a:5,w:{'기쁨':1,'설렘':.5},int:.9,work:'빛의 방',live:true,text:'정말 즐거웠어요. 빛 속에서 한참을 웃었어요.'},
 {id:'u11',name:'고요',a:2,w:{'편안함':1,'아름다움':.4},int:.2,work:'물이 되는 시간',live:false,text:'물이 되는 시간이 잔잔하고 포근했어요.'},
 {id:'u12',name:'가시',a:6,w:{'분노':1,'불편함':.5},int:.9,work:'낡은 의자',live:false,text:'낡은 의자 앞에서 이유 없이 화가 났어요. 억울한 마음이 올라왔어요.'}
];
const HUES=[0,25,-30,60,-60,140,-100,35,90,-20,170,-140];
USERS.forEach((u,i)=>{u.ov={hue:HUES[i%12],sat:1,lit:1,size:1};u.demo=true});
const INCOMING=['u7','u2'];
const load=()=>{try{return Object.assign({live:false,rev:null,liked:[],sent:{},rooms:[],inc:{}},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{live:false,rev:null,liked:[],sent:{},rooms:[],inc:{}}}};
let st=load();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
function me(){
  let a=[];try{a=JSON.parse(localStorage.getItem('em_chars')||'[]')}catch(e){}
  const r=a[a.length-1];if(!r)return null;
  return{ov:r.ov||{},mv:(r.vec&&r.vec.motion)||null,v:r.vec?(r.vec.mood*2-1):0,name:r.name||'이름 없는 감정',a:r.asset||1,w:r.vec.emotions||{},int:((r.vec.energy||0)+(r.vec.tension||0))/2,text:(r.text||'')+' '+(st.rev?st.rev.text:''),work:st.rev?st.rev.work:null,kws:r.kws||[]};
}
const cosw=(x,y)=>{let d=0,nx=0,ny=0;for(const k of new Set([...Object.keys(x),...Object.keys(y)])){const p=x[k]||0,q=y[k]||0;d+=p*q;nx+=p*p;ny+=q*q}return nx&&ny?d/Math.sqrt(nx*ny):0};
const toks=t=>new Set((t.match(/[가-힣]{2,}/g)||[]).map(s=>s.slice(0,2)));
function sim(m,u){
  const c=cosw(m.w,u.w),it=1-Math.abs(m.int-u.int),A=toks(m.text),B=toks(u.text);let ov=0;A.forEach(x=>{if(B.has(x))ov++});const tj=A.size&&B.size?ov/Math.min(A.size,B.size):0;
  const sw=m.work&&m.work===u.work?1:0,vis=m.a===u.a?1:0;
  return Math.round(100*(.4*c+.15*it+.25*Math.min(1,tj*1.6)+.15*sw+.05*vis));
}
const css=document.createElement('style');css.textContent=`
#mt{position:fixed;inset:0;z-index:50;display:none;flex-direction:column;background:linear-gradient(180deg,#f8f4fb,#f3f1f6);padding-top:env(safe-area-inset-top)}
#mt.show{display:flex}
#mt .hd{display:flex;align-items:center;gap:10px;padding:12px 16px 4px;flex:none}
#mt .hd b{flex:1;text-align:center;font-size:15px;font-weight:600;margin-right:36px}
#mt .bk{width:36px;height:36px;border:none;border-radius:50%;background:rgba(255,255,255,.7);font-size:16px}
#mt .demo{margin:6px 16px 0;padding:7px 12px;border-radius:12px;background:rgba(27,26,25,.06);font-size:12px;color:var(--mute);text-align:center;flex:none}
#mt .bd{flex:1;min-height:0;overflow:auto;padding:14px 20px calc(20px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}
#mt h2{font-size:22px;font-weight:600;letter-spacing:-.02em;margin:6px 0 0;text-align:center}
#mt p.s{font-size:13px;color:var(--mute);text-align:center;margin:4px 0 0}
#mt .me{display:flex;flex-direction:column;align-items:center;gap:6px}
#mt .me canvas{display:block;margin:0 auto;aspect-ratio:1}
#mt .card{border:none;text-align:left;background:rgba(255,255,255,.75);border-radius:20px;padding:16px;font-family:inherit;font-size:14px;color:var(--ink);display:flex;flex-direction:column;gap:4px}
#mt .card b{font-size:16px}#mt .card span{color:var(--mute);font-size:13px}
#mt .btn{height:52px;border:none;border-radius:999px;background:#0b0b0b;color:#fff;font-size:15px;font-family:inherit;flex:none}
#mt .btn.g{background:rgba(255,255,255,.8);color:var(--ink)}
#mt .btn:disabled{opacity:.3}
#mt .row{display:flex;gap:8px;flex-wrap:wrap}
#mt .chip{padding:9px 14px;border-radius:999px;border:none;background:rgba(255,255,255,.7);font-size:13px;font-family:inherit;color:var(--ink)}
#mt .chip.on{background:#0b0b0b;color:#fff}#mt .chip:disabled{opacity:.35}
#mt textarea,#mt input[type=text]{width:100%;border:none;border-radius:16px;background:rgba(255,255,255,.8);padding:14px;font-size:15px;font-family:inherit;color:var(--ink);outline:none;resize:none}
#mt .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#mt .u{border:none;background:rgba(255,255,255,.7);border-radius:20px;padding:10px 10px 12px;font-family:inherit;color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}
#mt .u:nth-child(2n){margin-top:22px}
#mt .u canvas{display:block;aspect-ratio:1;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
#mt .u:hover canvas{transform:scale(1.06)}#mt .u:active canvas{transform:scale(.97)}
#mt .u:nth-child(3n) img{animation-delay:-1.3s}#mt .u:nth-child(3n+1) img{animation-delay:-2.6s}
@keyframes fl{50%{transform:translateY(-5px)}}
#mt .u b{font-size:14px}#mt .u i{font-style:normal;font-size:11px;color:var(--mute)}
#mt .tag{font-size:11px;padding:3px 8px;border-radius:999px;background:rgba(27,26,25,.07)}
#mt .pc{font-size:12px;font-weight:600}
#mt .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#3ac47d;margin-right:5px}
#mt .sw{display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,.75);border-radius:20px;padding:16px}
#mt .tg{width:52px;height:30px;border-radius:999px;border:none;background:rgba(27,26,25,.2);position:relative}
#mt .tg::after{content:'';position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:.2s}
#mt .tg.on{background:#0b0b0b}#mt .tg.on::after{left:25px}
#mt .msgs{flex:1;display:flex;flex-direction:column;gap:8px;overflow:auto}
#mt .mg{max-width:80%;padding:10px 13px;border-radius:16px;background:rgba(255,255,255,.85);font-size:14px;line-height:1.45;align-self:flex-start}
#mt .mg.mine{background:#0b0b0b;color:#fff;align-self:flex-end}#mt .mg small{display:block;font-size:11px;color:var(--mute);margin-bottom:2px}
#mt .mem{display:flex;gap:8px;justify-content:center}#mt .mem canvas{aspect-ratio:1;flex:none}
#mt .pulse{width:90px;height:90px;border-radius:50%;margin:10px auto;background:radial-gradient(circle,#c9b6ff,rgba(201,182,255,0));animation:pl 1.6s ease-in-out infinite}
@keyframes pl{50%{transform:scale(1.5);opacity:.4}}
`;
document.head.appendChild(css);
const root=document.createElement('div');root.id='mt';document.body.appendChild(root);new MutationObserver(()=>mountAll(root)).observe(root,{childList:true});
let V='hub',stack=[],ctx={},timers=[],USER=null,PROF=null;
const sb=window.sb;
async function loadProf(){
  if(!sb||!USER){PROF=null;return}
  const {data}=await sb.from('profiles').select('nickname').eq('id',USER.id).maybeSingle();PROF=data||{nickname:null};
}
if(sb){
  sb.auth.getSession().then(async({data})=>{USER=data.session?data.session.user:null;await loadProf();
    if(USER&&localStorage.getItem('em_open_match'))enter()});
  sb.auth.onAuthStateChange(async(ev,ses)=>{USER=ses?ses.user:null;if(ev==='SIGNED_IN'){await loadProf();if(localStorage.getItem('em_open_match'))enter()}if(ev==='SIGNED_OUT'){PROF=null}});
}
function enter(){root.classList.add('show');stack=[];ctx={};V=!USER?'login':(PROF&&PROF.nickname?'hub':'nick');if(V==='hub')localStorage.removeItem('em_open_match');draw()}
const clr=()=>{timers.forEach(clearTimeout);timers=[]};
const go=(v,c={},push=true)=>{if(push)stack.push([V,ctx]);V=v;ctx=c;draw()};
const back=()=>{clr();const p=stack.pop();if(!p){root.classList.remove('show');return}V=p[0];ctx=p[1];draw()};
const U=id=>USERS.find(u=>u.id===id);
const kwsOf=u=>Object.keys(u.w).map(k=>`<span class="tag">${k}</span>`).join('');
const CV=(o,mode,px)=>{const ov=Object.assign(defaultOv(),o.ov||{});const m=o.mv||motionOf(o.w||{});const e=(o.int==null?.5:o.int);
  return `<canvas data-cv data-id="${o.a}" data-mode="${mode}" data-ov='${JSON.stringify(ov)}' data-m='${JSON.stringify(m)}' data-en="${e}" data-mv="${o.v||0}" data-sp="${(.6+e*1.2).toFixed(2)}" data-fx="${autoFx(k=>(o.w||{})[k]||0)}" style="width:${px}"></canvas>`};
const shell=(title,body)=>`<div class="hd"><button class="bk" data-a="back">←</button><b>${title}</b></div><div class="demo">체험용 · 화면 속 다른 사람은 모두 테스트 데이터예요. 실제 사용자가 아니에요.</div><div class="bd">${body}</div>`;
function draw(){
  if(V==='login'){
    root.innerHTML=shell('로그인',`<h2>이메일로 시작해요</h2><p class="s">비밀번호 없이, 메일로 온 링크를 누르면 들어와요.</p>
    <input type="email" id="em" placeholder="이메일 주소" autocomplete="email" style="width:100%;border:none;border-radius:16px;background:rgba(255,255,255,.8);padding:14px;font-size:16px;font-family:inherit;outline:none">
    <button class="btn" data-a="sendlink">로그인 링크 받기</button><p class="s" id="lmsg">${ctx.msg||''}</p>`);return}
  if(V==='nick'){
    const m0=me();
    root.innerHTML=shell('프로필',`<h2>다른 사람에게 보일 이름</h2><p class="s">실명이 아니어도 돼요. 언제든 바꿀 수 있어요.</p>
    <input type="text" id="nk" maxlength="16" value="${m0&&m0.name&&m0.name!=='이름 없는 감정'?m0.name:''}" placeholder="닉네임">
    <button class="btn" data-a="nickok">저장</button><p class="s" id="lmsg">${ctx.msg||''}</p>`);return}
  const m=me();let h='';
  if(!m){root.innerHTML=shell('EMOTION MATCH','<h2>먼저 감정 캐릭터를 만들어요</h2><button class="btn" data-a="close">돌아가기</button>');return}
  if(V==='hub'){
    h=`<div class="me">${CV(m,"full","min(46vw,200px)")}<b>${m.name}</b><span class="tag">${Object.keys(m.w).filter(k=>m.w[k]>0).join(' · ')}</span></div>
    <p class="s">같은 전시, 다른 감정. 내 감정으로 사람을 만나요.</p>
    <button class="card" data-a="rev"><b>감상 남기기</b><span>${st.rev?`"${st.rev.work}" · 남긴 감상 있음`:'작품과 한마디를 남기면 매칭이 정확해져요'}</span></button>
    <button class="card" data-a="live"><b>LIVE MATCHING</b><span>지금 만날 수 있는 사람과 연결 · ${st.live?'참여 중':'꺼짐'}</span></button>
    <button class="card" data-a="disc"><b>DISCOVER MATCH</b><span>다른 관람객의 캐릭터와 감상 둘러보기</span></button>
    <button class="card" data-a="reqs"><b>대화 신청함</b><span>받은 신청 ${INCOMING.filter(i=>!st.inc[i]).length}건 · 보낸 신청 ${Object.keys(st.sent).length}건</span></button>
    <div class="row"><button class="chip on">비슷한 감정</button><button class="chip" disabled>다른 감정 · 곧 열려요</button></div>
    <div class="row" style="justify-content:space-between;align-items:center"><span class="tag">로그인됨 · ${PROF&&PROF.nickname?PROF.nickname:''}</span><button class="chip" data-a="logout">로그아웃</button></div>`;
    root.innerHTML=shell('EMOTION MATCH',h);
  }else if(V==='rev'){
    const r=st.rev||{work:WORKS[0],text:''};
    root.innerHTML=shell('감상 남기기',`<h2>어떤 작품이 남았나요?</h2><div class="row" id="wk">${WORKS.map(w=>`<button class="chip ${r.work===w?'on':''}" data-a="wk" data-v="${w}">${w}</button>`).join('')}</div>
    <textarea id="rv" rows="5" maxlength="200" placeholder="그 앞에서 느낀 것을 한두 문장으로">${r.text}</textarea>
    <p class="s">감상은 언제든 남길 수 있어요. 실시간 만남과는 따로예요.</p><button class="btn" data-a="revok">저장</button>`);
  }else if(V==='live'){
    if(!st.live){
      root.innerHTML=shell('LIVE MATCHING',`<h2>지금 만날 수 있나요?</h2><p class="s">감상을 남겼다고 자동으로 참여되지 않아요.<br>켜야만 대기열에 들어가고, 언제든 끌 수 있어요.</p>
      <div class="sw"><div><b>지금 만날 수 있어요</b></div><button class="tg" data-a="livetog"></button></div>`);
    }else if(!ctx.grp){
      root.innerHTML=shell('LIVE MATCHING',`<h2>비슷한 감정을 찾는 중</h2><div class="pulse"></div><p class="s">체험용: 테스트 사용자 ${USERS.filter(u=>u.live).length}명 중에서 찾아요</p><button class="btn g" data-a="livetog">대기 취소</button>`);
      clr();timers.push(setTimeout(()=>{if(V!=='live'||!st.live)return;
        const g=USERS.filter(u=>u.live).map(u=>[u,sim(m,u)]).sort((a,b)=>b[1]-a[1]).slice(0,2+(m.int>.5?1:0));ctx={grp:g};draw()},2600));
    }else{
      root.innerHTML=shell('LIVE MATCHING',`<h2>${ctx.grp.length+1}명이 모였어요</h2><p class="s">체험용 매칭 · 감정과 감상이 가까운 순서예요</p>
      <div class="grid">${ctx.grp.map(([u,s])=>`<div class="u">${CV(u,"lite","100%")}<b>${u.name}</b><div>${kwsOf(u)}</div><span class="pc">${s}% 비슷해요</span></div>`).join('')}</div>
      <button class="btn" data-a="grproom">그룹 대화방 들어가기</button><button class="btn g" data-a="livetog">매칭 취소</button>`);
    }
  }else if(V==='disc'){
    const l=USERS.map(u=>[u,sim(m,u)]).sort((a,b)=>b[1]-a[1]);
    root.innerHTML=shell('DISCOVER',`<p class="s">비슷한 순서로 모여 있어요 (체험용 데이터)</p><div class="grid">${l.map(([u,s])=>`<button class="u" data-a="user" data-v="${u.id}">${CV(u,"lite","100%")}<b>${u.name}</b><div>${kwsOf(u)}</div><span class="pc">${s}%</span></button>`).join('')}</div>`);
  }else if(V==='user'){
    const u=U(ctx.id),s=sim(m,u),liked=st.liked.includes(u.id),sent=st.sent[u.id];
    root.innerHTML=shell(u.name,`<div class="me">${CV(u,"full","min(46vw,200px)")}<b>${u.name}</b><div class="row" style="justify-content:center">${kwsOf(u)}</div><span class="pc">${s}% 비슷해요</span></div>
    <div class="card"><span>인상 깊었던 작품 · ${u.work}</span><b style="font-weight:500;line-height:1.5">${u.text}</b></div>
    <div class="row"><button class="btn g" style="flex:1" data-a="like">${liked?'♥ 공감했어요':'♡ 공감'}</button><button class="btn" style="flex:2" data-a="ask" ${sent?'disabled':''}>${sent?'신청을 보냈어요':'대화 신청'}</button></div>
    <p class="s">상대가 수락하기 전에는 대화가 열리지 않고, 개인정보는 보이지 않아요.</p>`);
  }else if(V==='reqs'){
    const inc=INCOMING.map(U).map(u=>{const x=st.inc[u.id];return`<div class="card"><div class="row" style="align-items:center">${CV(u,"lite","52px")}<div style="flex:1"><b>${u.name}</b><br><span>${sim(m,u)}% 비슷해요</span></div></div>
      <span>${u.text}</span>${x?`<span>${x==='ok'?'수락했어요':'거절했어요'}</span>`:`<div class="row"><button class="chip" data-a="deny" data-v="${u.id}">거절</button><button class="chip on" data-a="accept" data-v="${u.id}">수락</button></div>`}</div>`}).join('');
    const snt=Object.entries(st.sent).map(([id,x])=>{const u=U(id);return`<button class="card" data-a="${x==='ok'?'room1':'noop'}" data-v="${id}"><b>${u.name}</b><span>${x==='ok'?'수락됐어요 · 대화 열기':'답을 기다리는 중 (체험용 자동 응답)'}</span></button>`}).join('')||'<p class="s">보낸 신청이 없어요</p>';
    root.innerHTML=shell('대화 신청함',`<b>받은 신청</b>${inc}<b>보낸 신청</b>${snt}`);
  }else if(V==='room'){
    const mem=ctx.mem.map(U);
    root.innerHTML=shell(ctx.mem.length>1?'그룹 대화':mem[0].name,`<div class="mem">${mem.map(u=>CV(u,"lite","56px")).join('')}${CV(m,"lite","56px")}</div>
    <div class="demo" style="margin:0">체험용 대화 · 자동 답장이에요</div>
    <div class="msgs" id="ms">${ctx.msgs.map(g=>`<div class="mg ${g.me?'mine':''}">${g.me?'':`<small>${g.n}</small>`}${g.t}</div>`).join('')}</div>
    <div class="row"><input type="text" id="ci" placeholder="메시지" style="flex:1"><button class="chip on" data-a="send">보내기</button></div>
    <button class="btn g" data-a="meet">만나기로 해요</button>`);
    const ms=$('ms');if(ms)ms.scrollTop=ms.scrollHeight;
  }else if(V==='meet'){
    const c=ctx;
    root.innerHTML=shell('만남 정하기',`<h2>어디서 볼까요?</h2><div class="row"><button class="chip ${c.pl==='lobby'?'on':''}" data-a="pl" data-v="lobby">전시장 로비</button><button class="chip" disabled>제휴 카페 · 곧 열려요</button></div>
    <div class="row">${['지금','30분 뒤','1시간 뒤'].map(t=>`<button class="chip ${c.tm===t?'on':''}" data-a="tm" data-v="${t}">${t}</button>`).join('')}</div>
    ${c.done?`<div class="card"><b>정해졌어요</b><span>${c.pl==='lobby'?'전시장 로비':''} · ${c.tm}<br>체험용 데이터라 실제 약속은 만들어지지 않았어요.</span></div>`:`<button class="btn" data-a="meetok" ${c.pl&&c.tm?'':'disabled'}>정하기</button>`}`);
  }
}
const reply=(u,t)=>{const o=['저도 비슷했어요. 그 작품 앞에서 한참 서 있었어요.',`저는 "${u.text.split(/[.!?]/)[0].slice(0,24)}…" 이런 기분이었어요.`,'어떤 부분에서 그렇게 느꼈는지 궁금해요.','같이 한 번 더 보러 갈까요?'];return o[Math.abs(t.length+u.name.length)%o.length]};
const openRoom=(mem)=>{go('room',{mem,msgs:[{n:U(mem[0]).name,t:'안녕하세요, 반가워요. 어떤 작품이 제일 남았어요?'}]})};
root.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,m=me();
  if(a==='sendlink'){const em=$('em').value.trim();if(!em)return;ctx.msg='보내는 중…';$('lmsg').textContent=ctx.msg;
    sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname}}).then(({error})=>{ctx.msg=error?'보내지 못했어요: '+error.message:'메일을 보냈어요. 메일 속 링크를 이 브라우저에서 눌러주세요.';$('lmsg').textContent=ctx.msg});return}
  if(a==='nickok'){const n=$('nk').value.trim();if(!n)return;sb.from('profiles').upsert({id:USER.id,nickname:n}).then(({error})=>{if(error){$('lmsg').textContent='저장하지 못했어요: '+error.message;return}PROF={nickname:n};localStorage.removeItem('em_open_match');V='hub';draw()});return}
  if(a==='logout'){sb.auth.signOut().then(()=>{USER=null;PROF=null;localStorage.removeItem('em_open_match');root.classList.remove('show')});return}
  if(a==='back')back();else if(a==='close'){root.classList.remove('show')}
  else if(a==='rev')go('rev');
  else if(a==='wk'){ctx.work=v;st.rev=st.rev||{work:v,text:''};st.rev.work=v;save();draw()}
  else if(a==='revok'){const t=$('rv').value.trim();st.rev={work:st.rev?st.rev.work:WORKS[0],text:t};save();back()}
  else if(a==='live')go('live');
  else if(a==='livetog'){st.live=!st.live;ctx={};save();clr();draw()}
  else if(a==='grproom')openRoom(ctx.grp.map(g=>g[0].id));
  else if(a==='disc')go('disc');
  else if(a==='user')go('user',{id:v});
  else if(a==='like'){const i=st.liked.indexOf(ctx.id);i<0?st.liked.push(ctx.id):st.liked.splice(i,1);save();draw()}
  else if(a==='ask'){st.sent[ctx.id]='wait';save();draw();const id=ctx.id;timers.push(setTimeout(()=>{st.sent[id]='ok';save();if(V==='user'||V==='reqs')draw()},3500))}
  else if(a==='reqs')go('reqs');
  else if(a==='accept'){st.inc[v]='ok';save();openRoom([v])}
  else if(a==='deny'){st.inc[v]='no';save();draw()}
  else if(a==='room1')openRoom([v]);
  else if(a==='send'){const i=$('ci'),t=i.value.trim();if(!t)return;ctx.msgs.push({me:1,t});const mem=ctx.mem.map(U),u=mem[ctx.msgs.length%mem.length];draw();
    timers.push(setTimeout(()=>{if(V==='room'){ctx.msgs.push({n:u.name,t:reply(u,t)});draw()}},1200))}
  else if(a==='meet')go('meet',{mem:ctx.mem});
  else if(a==='pl'){ctx.pl=v;draw()}else if(a==='tm'){ctx.tm=v;draw()}
  else if(a==='meetok'){ctx.done=true;draw()}
});
export function openMatch(){if(sb)enter();else{stack=[];V='hub';ctx={};root.classList.add('show');draw()}}
window.openMatch=openMatch;
