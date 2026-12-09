/* EMOTION MATCH — 체험용 모의 매칭 (서버 없음)
   - 다른 사용자는 모두 테스트용 가짜 데이터이며 화면마다 '체험용'으로 표시한다.
   - 실제 다중 사용자 연결은 README 의 '실제 서비스 구조' 참고. */
import {mountAll,motionOf,defaultOv,autoFx,CNAME} from './charview.js?v=1797121000';
import {simScore,SIM_NOTE} from './sim.js?v=1796930000';
import {themeCSS,applyTheme,DEFAULT_THEME} from './themes.js?v=1796960000';
const $=id=>document.getElementById(id);
const KEY='em_match';
const IMG=n=>`assets/cut/char_${String(n).padStart(2,"0")}.webp?v=1796930000`;
const NAMES=CNAME;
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
// ★ 임시 체험용 사용자 스위치: 나중에 지우려면 FAKE_USERS 를 false 로 바꾸면 끝 (아래 FAKE 목록은 그대로 둬도 됨)
const FAKE_USERS=true;
const FAKE=[
 ['달빛','초승달',239,{'그리움':1,'공허함':.5},.3,'잠긴 정원','밤에 혼자 서 있는 달 같았어요. 조용한데 조금 쓸쓸했어요.'],
 ['보라','별빛공주',237,{'아름다움':1,'설렘':.7},.7,'빛의 방','빛이 머리카락처럼 흘러내려서 한참 쳐다봤어요.'],
 ['몽실','꽃별솜',214,{'기쁨':1,'편안함':.6},.6,'흐르는 벽','벽이 흐르는 걸 보다가 저도 모르게 웃었어요.'],
 ['한겹','비구름잎',233,{'슬픔':1,'편안함':.4},.3,'낡은 의자','비 오는 날 의자에 앉아 있는 기분이었어요.'],
 ['반짝','수정용',218,{'낯섦':1,'아름다움':.6},.6,'잠긴 정원','처음 보는 생명체를 만난 것처럼 신기했어요.'],
 ['폭신','솜뭉치',163,{'편안함':1,'그리움':.6},.2,'물이 되는 시간','이불 속에 있는 것처럼 포근했어요.'],
 ['불씨','불꽃솜',231,{'설렘':1,'분노':.4},.9,'빛의 방','심장이 쿵쿵 뛰었어요. 뜨겁고 설렜어요.'],
 ['물방울','방울덩이',216,{'혼란':1,'낯섦':.5},.5,'흐르는 벽','어디가 앞인지 모르겠어서 계속 헤맸어요.'],
 ['이슬이','눈물젤리',219,{'슬픔':1,'공허함':.6},.35,'물이 되는 시간','괜히 눈물이 날 것 같았어요. 이유는 모르겠어요.'],
 ['데이지','데이지빛',235,{'기쁨':1,'설렘':.8},.85,'빛의 방','햇살 속에 서 있는 느낌! 그냥 너무 좋았어요.'],
 ['덤불','이끼동굴',220,{'불안':1,'불편함':.5},.7,'잠긴 정원','동굴 안이 어두워서 계속 뒤를 돌아봤어요.'],
 ['뿔이','뿔솜괴물',236,{'분노':1,'불편함':.6},.85,'낡은 의자','괜히 심술이 났어요. 투덜거리고 싶었어요.'],
 ['구슬','고리행성',232,{'아름다움':1,'낯섦':.5},.45,'빛의 방','우주 한가운데 떠 있는 것 같았어요.'],
 ['솜사탕','별빛솜구름',224,{'설렘':1,'편안함':.6},.55,'흐르는 벽','달콤하고 몽글몽글한 기분이었어요.'],
 ['고슴','가시별솜',228,{'불안':1,'혼란':.5},.8,'잠긴 정원','가시가 곤두선 것처럼 예민해졌어요.'],
 ['새싹','새싹요정',217,{'편안함':1,'기쁨':.6},.4,'물이 되는 시간','마음이 조금씩 자라나는 느낌이 들었어요.']
];
if(FAKE_USERS)FAKE.forEach((f,i)=>USERS.push({id:'f'+(i+1),name:f[0],a:f[2],w:f[3],int:f[4],work:f[5],live:true,text:f[6],ov:{hue:0,sat:1,lit:1,size:1},demo:true}));
const HUES=[0,25,-30,60,-60,140,-100,35,90,-20,170,-140];
USERS.forEach((u,i)=>{if(!u.id.startsWith('f'))u.ov={hue:HUES[i%12],sat:1,lit:1,size:1};u.demo=true});
const INCOMING=['u7','u2'];
const load=()=>{try{return Object.assign({live:false,rev:null,liked:[],sent:{},rooms:[],inc:{}},JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return{live:false,rev:null,liked:[],sent:{},rooms:[],inc:{}}}};
let st=load();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
function me(){
  let a=[];try{a=JSON.parse(localStorage.getItem('em_chars')||'[]')}catch(e){}
  const r=a[a.length-1];if(!r)return null;
  return{ov:r.ov||{},mv:(r.vec&&r.vec.motion)||null,v:r.vec?(r.vec.mood*2-1):0,name:r.name||'이름 없는 감정',a:r.asset||1,w:r.vec.emotions||{},int:((r.vec.energy||0)+(r.vec.tension||0))/2,text:r.work?(r.text||''):(r.text||'')+' '+(st.rev?st.rev.text:''),work:r.work||(st.rev?st.rev.work:null),kws:r.kws||[]};
}
const sim=simScore;
const css=document.createElement('style');css.textContent=`
#mt{position:fixed;inset:0;z-index:50;display:none;flex-direction:column;background:linear-gradient(180deg,var(--bg),var(--bg2));padding-top:env(safe-area-inset-top)}
#mt.show{display:flex}
#mt{color:var(--ink)}#mt button{color:var(--btn-ink)}#mt input,#mt textarea{color:var(--btn-ink)}
#mt .hd{display:flex;align-items:center;gap:10px;padding:12px 16px 4px;flex:none}
#mt .hd b{flex:1;text-align:center;font-size:15px;font-weight:600;margin-right:36px}
#mt .bk{width:36px;height:36px;border:none;border-radius:50%;background:rgba(var(--surf),.7);font-size:16px}
#mt .demo{display:none!important;margin:6px 16px 0;padding:7px 12px;border-radius:12px;background:rgba(var(--ink-rgb),.06);font-size:12px;color:var(--mute);text-align:center;flex:none}
#mt .bd{flex:1;min-height:0;overflow:auto;padding:14px 20px calc(20px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}
#mt h2{font-size:22px;font-weight:600;letter-spacing:-.02em;margin:6px 0 0;text-align:center}
#mt p.s{font-size:13px;color:var(--mute);text-align:center;margin:4px 0 0}
#mt .me{display:flex;flex-direction:column;align-items:center;gap:6px}
#mt .me canvas{display:block;margin:0 auto;aspect-ratio:1}
#mt .card{border:none;text-align:left;background:rgba(var(--surf),.75);border-radius:20px;padding:16px;font-family:inherit;font-size:14px;color:var(--ink);display:flex;flex-direction:column;gap:4px}
#mt .card b{font-size:16px}#mt .card span{color:var(--mute);font-size:13px}
#mt .btn{height:52px;border:none;border-radius:999px;background:var(--on-bg);color:var(--on-ink);font-size:15px;font-family:inherit;flex:none}
#mt .btn.g{background:rgba(var(--surf),.8);color:var(--ink)}
#mt .btn:disabled{opacity:.3}
#mt .row{display:flex;gap:8px;flex-wrap:wrap}
#mt .chip{padding:9px 14px;border-radius:999px;border:1px solid rgba(var(--ink-rgb),.14);background:rgba(var(--surf),.6);font-size:13px;font-family:inherit;color:var(--ink)}
#mt .chip.on{background:var(--on-bg);color:var(--on-ink);border-color:var(--on-bg)}#mt .chip:disabled{opacity:.35}
#mt textarea,#mt input[type=text]{width:100%;border:none;border-radius:16px;background:rgba(var(--surf),.8);padding:14px;font-size:15px;font-family:inherit;color:var(--ink);outline:none;resize:none}
#mt .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#mt .u{border:none;background:rgba(var(--surf),.7);border-radius:20px;padding:10px 10px 12px;font-family:inherit;color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}
#mt .u:nth-child(2n){margin-top:22px}
#mt .u canvas{display:block;aspect-ratio:1;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
#mt .u:hover canvas{transform:scale(1.06)}#mt .u:active canvas{transform:scale(.97)}
#mt .u:nth-child(3n) img{animation-delay:-1.3s}#mt .u:nth-child(3n+1) img{animation-delay:-2.6s}
@keyframes fl{50%{transform:translateY(-5px)}}
#mt .u b{font-size:14px}#mt .u i{font-style:normal;font-size:11px;color:var(--mute)}
#mt .tag{font-size:11px;padding:3px 8px;border-radius:999px;background:rgba(var(--ink-rgb),.07)}
#mt .pc{font-size:12px;font-weight:600}
#mt .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--ok);margin-right:5px}
#mt .sw{display:flex;align-items:center;justify-content:space-between;background:rgba(var(--surf),.75);border-radius:20px;padding:16px}
#mt .tg{width:52px;height:30px;border-radius:999px;border:none;background:rgba(var(--ink-rgb),.2);position:relative}
#mt .tg::after{content:'';position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:var(--surf-solid);transition:.2s}
#mt .tg.on{background:var(--on-bg)}#mt .tg.on::after{left:25px}
#mt .bd.lv-live>:first-child{margin-top:auto}#mt .bd.lv-live>:last-child{margin-bottom:auto}
#mt .msgs{flex:1;display:flex;flex-direction:column;gap:8px;overflow:auto}
#mt .mg{max-width:80%;padding:10px 13px;border-radius:16px;background:rgba(var(--surf),.85);font-size:14px;line-height:1.45;align-self:flex-start}
#mt .mg.mine{background:var(--on-bg);color:var(--on-ink);align-self:flex-end}#mt .mg small{display:block;font-size:11px;color:var(--mute);margin-bottom:2px}
#mt .mem{display:flex;gap:8px;justify-content:center}#mt .mem canvas{aspect-ratio:1;flex:none}
#mt .pulse{width:90px;height:90px;border-radius:50%;margin:10px auto;background:radial-gradient(circle,var(--accent2),rgba(var(--accent2-rgb),0));animation:pl 1.6s ease-in-out infinite}
@keyframes pl{50%{transform:scale(1.5);opacity:.4}}
#mt .lvh{text-align:center}#mt .lvh b{display:block;font-size:clamp(24px,3vw,32px);font-weight:700;letter-spacing:-.02em;line-height:1.2}#mt .lvh span{display:inline-flex;align-items:center;gap:7px;margin-top:6px;font-size:14px;color:var(--mute)}#mt .lvh span svg{width:18px;height:18px;flex:none}#mt .lvh em{font-style:normal;color:var(--accent);font-weight:700}
#mt .orb{position:relative;width:min(100%,980px,max(300px,calc(100vh - 350px)));aspect-ratio:1;margin:2px auto;flex:none}
#mt .orb i{position:absolute;left:50%;top:50%;border-radius:50%;border:1px solid rgba(var(--ink-rgb),.17);transform:translate(-50%,-50%);pointer-events:none}#mt .orb i:nth-of-type(1){background:rgba(var(--accent2-rgb),.16)}#mt .orb i:nth-of-type(2){background:rgba(var(--accent2-rgb),.07)}
#mt .orb .wdg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#mt .orb .wdg path.fl{fill:none;stroke:none}#mt .orb .spk{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#mt .orb .spk path{fill:none;stroke:rgba(var(--ink-rgb),.14);stroke-width:1px;vector-effect:non-scaling-stroke;stroke-dasharray:2 5}#mt .orb .wdg path{fill:none;stroke:rgba(var(--accent-rgb),.55);stroke-width:2.5px;vector-effect:non-scaling-stroke;stroke-linecap:round}#mt .orb .gz{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;transform-origin:50% 50%;transition:transform .12s linear}#mt .orb .zl.me{color:rgba(var(--ink-rgb),.8);font-weight:700}
#mt .orb .zd{position:absolute;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;background:var(--zd-off);box-shadow:0 0 0 2px var(--bg)}#mt .orb .zd.on{background:var(--accent)}#mt .orb .zd.me{background:var(--zd-on)}
#mt .orb .zl{position:absolute;font-size:clamp(11px,1.15vw,14px);font-weight:500;letter-spacing:.02em;color:rgba(var(--ink-rgb),.5);transform:translate(-50%,-50%);pointer-events:none;white-space:nowrap}
#mt .orb .meo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:27%;border-radius:50%}
#mt .orb .mel{position:absolute;left:50%;top:60%;transform:translateX(-50%);z-index:2;padding:4px 12px;border-radius:999px;border:1px solid rgba(var(--ink-rgb),.14);background:rgba(var(--surf),.95);color:var(--ink);font-size:12px;font-weight:600;white-space:nowrap;pointer-events:none}
#mt .orb .meo.hid{opacity:.5}#mt .orb .meo.hid::after{content:'';position:absolute;inset:-6%;border-radius:50%;border:1.5px dashed rgba(var(--ink-rgb),.25);pointer-events:none}
#mt .orbu{position:absolute;border:none;background:none;padding:0;transform:translate(-50%,-50%);animation:drift 7s ease-in-out infinite;color:var(--ink);font-family:inherit}
#mt .orbu::before{display:none}
#mt .orbu em{position:absolute;top:94%;left:50%;transform:translateX(-50%);padding:3px 9px;border-radius:999px;border:1px solid rgba(var(--ink-rgb),.12);background:rgba(var(--surf),.92);font-size:11px;font-weight:500;line-height:1.2;font-style:normal;white-space:nowrap;color:var(--ink)}
@keyframes drift{50%{transform:translate(calc(-50% + 4px),calc(-50% - 7px))}}
@media (prefers-reduced-motion:reduce){#mt .orbu{animation:none}}
#mt .sw small{display:block;font-size:12px;color:var(--mute);margin-top:3px}
#mt .sheet{background:rgba(var(--surf),.92);border-radius:24px;padding:14px;box-shadow:0 8px 30px rgba(var(--shadow-rgb),.08);display:flex;flex-direction:column;gap:8px;flex:none}
#mt .sheet p{margin:0;font-size:14px;line-height:1.5}
#sheetbox .sheet{position:fixed;left:50%;bottom:88px;width:min(440px,calc(100% - 32px));transform:translateX(-50%);z-index:30;box-shadow:0 12px 40px rgba(var(--shadow-rgb),.18);animation:shup .42s cubic-bezier(.22,1,.36,1)}
@keyframes shup{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}
#mt .seg{display:flex;align-items:center;gap:2px;padding:4px;border-radius:999px;border:1px solid rgba(var(--ink-rgb),.14);background:rgba(var(--surf),.6)}
#mt .seg button{border:none;background:none;border-radius:999px;padding:10px 20px;font-size:14px;font-family:inherit;color:var(--mute);white-space:nowrap}
#mt .seg button.on{background:var(--on-bg);color:var(--on-ink);font-weight:600}
#mt .seg .st{display:inline-flex;align-items:center;gap:7px;padding:10px 14px;font-size:13px;font-weight:600;color:var(--ink)}#mt .seg .st i{width:8px;height:8px;border-radius:50%;background:var(--zd-on)}
#mt .bd.wn{padding-bottom:16px}
#mt .nav{flex:none;position:relative;z-index:2;display:flex;gap:2px;align-items:center;width:min(calc(100% - 24px),1120px);margin:0 auto calc(12px + env(safe-area-inset-bottom));padding:6px;border-radius:999px;background:rgba(var(--nav-rgb),.94);border:1px solid rgba(var(--ink-rgb),.1);box-shadow:0 10px 28px rgba(var(--shadow-rgb),.12)}
#mt .nav button{flex:1;height:48px;border:none;border-radius:999px;background:none;font-size:14px;font-family:inherit;color:var(--mute);position:relative;display:flex;align-items:center;justify-content:center;gap:9px}#mt .nav button svg{width:20px;height:20px;flex:none}
#mt .nav button.on{background:var(--on-bg);color:var(--on-ink);font-weight:600}
#mt .nav button:not(.on)+button:not(.on)::before{content:'';position:absolute;left:0;top:28%;height:44%;width:1px;background:rgba(var(--ink-rgb),.16)}
#mt .nav u{position:absolute;top:6px;left:calc(50% + 12px);min-width:16px;height:16px;border-radius:8px;background:var(--badge);color:var(--on-badge);font-size:10px;text-decoration:none;line-height:16px;text-align:center}
#mt .sec{font-size:13px;color:var(--mute);margin:8px 0 -4px}
#mt .rec{display:flex;gap:12px;align-items:center;background:rgba(var(--surf),.75);border-radius:20px;padding:12px}
#mt .rec .t{flex:1;min-width:0;font-size:13px;line-height:1.45}#mt .rec .t span{display:block;color:var(--mute);font-size:11px}
#mt .dbg{font-size:12px;font-family:ui-monospace,monospace;background:rgba(var(--surf),.7);border-radius:16px;padding:12px;line-height:1.7;white-space:pre-wrap;word-break:break-all}

/* ===== LAVENDER 리디자인(STEP 2): 배경 그래픽 · 헤더 · 위치 카드 ===== */
#mt>*{position:relative;z-index:1}
#mt>.bgart{position:absolute;z-index:0;inset:0;overflow:hidden;pointer-events:none}
#mt .bgart svg{position:absolute;display:block}
#mt .bgart .s1{left:-7%;top:7%;width:clamp(160px,27vw,400px);fill:var(--art1);opacity:.6}
#mt .bgart .s2{left:-2%;top:24%;width:clamp(130px,19vw,300px);fill:var(--art1);opacity:.32}
#mt .bgart .s3{right:-8%;bottom:-10%;width:clamp(220px,36vw,560px);fill:var(--art2)}
#mt .bgart .s4{right:-4%;bottom:1%;width:clamp(150px,24vw,380px);fill:var(--art1);opacity:.85}
#mt .bgart .s5{right:14%;bottom:-2%;width:clamp(56px,8vw,130px);fill:var(--art3)}
#mt .bgart .ln{left:0;top:0;width:100%;height:100%;fill:none;stroke:var(--ink);stroke-opacity:.3;stroke-width:1}
#mt .bgart .dots{right:3%;top:20%;width:130px;opacity:.55}#mt .bgart .dots circle{fill:var(--accent)}
#mt .bgart .cap{position:absolute;left:28px;top:34%;font:500 10px/2 ui-monospace,Menlo,monospace;letter-spacing:.2em;color:rgba(var(--ink-rgb),.55)}
#mt .bgart::after{content:'';position:absolute;inset:0;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .12 0 0 0 0 .1 0 0 0 0 .08 0 0 0 .9 -.25'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");opacity:calc(var(--grain) * 4)}
#mt .mtop{flex:none;display:grid;grid-template-columns:1fr auto;align-items:center;gap:12px;width:100%;max-width:1280px;margin:0 auto;padding:16px 24px 4px}
#mt .brand{display:flex;align-items:center;gap:10px;font-size:17px;font-weight:700;letter-spacing:-.01em;white-space:nowrap;min-width:0}
#mt .brand svg{width:34px;height:34px;flex:none}
#mt .tr{display:flex;align-items:center;gap:10px;justify-self:end}
#mt .ibt,#mt .av{width:42px;height:42px;border-radius:50%;border:1px solid rgba(var(--ink-rgb),.14);background:rgba(var(--surf),.7);padding:0;display:flex;align-items:center;justify-content:center;position:relative;flex:none}
#mt .ibt svg{width:21px;height:21px}
#mt .ibt.on{background:var(--on-bg);color:var(--on-ink);border-color:transparent}
#mt .ibt u{position:absolute;top:9px;right:10px;width:8px;height:8px;border-radius:50%;background:var(--badge);text-decoration:none}
#mt .av{overflow:hidden;padding:4px}#mt .av canvas{display:block;width:100%}
#mt .bd.lv-live,#mt .bd.lv-disc{width:100%;max-width:1080px;margin:0 auto}
#mt .bd.lv-disc{max-width:760px}
#mt .zr{justify-content:center}
#mt .chip.z{display:inline-flex;align-items:center;gap:7px;height:42px;padding:0 16px;font-weight:500}
#mt .chip.z svg{width:16px;height:16px;flex:none}
#mt .chip.z small{font-size:11px;opacity:.55}
#mt .orbu em.up{top:auto;bottom:94%}#mt .orbu em.rt{top:50%;left:106%;transform:translateY(-50%)}#mt .orbu em.lt{top:50%;left:auto;right:106%;transform:translateY(-50%)}#mt .orbu em.off{visibility:hidden}
/* 위치 패널: 위치 카드 + 내 위치 공유 + 연결 점검/참여 종료 (레이더와 독립) */
#mt .pos{display:none}
#mt .lpanel{width:min(100%,560px);margin:2px auto 0;display:grid;grid-template-columns:1fr auto;align-items:center;gap:0 14px;padding:10px 16px;border-radius:24px;background:rgba(var(--surf),.9);border:1px solid rgba(var(--ink-rgb),.1);box-shadow:0 6px 20px rgba(var(--shadow-rgb),.08);position:relative;z-index:2;flex:none}
#mt .lpanel>.s{display:none}
#mt .loc{display:flex;align-items:center;gap:12px;min-width:0}
#mt .loc .pn{width:40px;height:40px;border-radius:50%;background:rgba(var(--accent2-rgb),.4);display:flex;align-items:center;justify-content:center;color:var(--accent);flex:none}
#mt .loc .pn svg{width:20px;height:20px}
#mt .loc b{display:block;font-size:15px}#mt .loc small{display:block;font-size:12px;color:var(--mute);margin-top:2px}
#mt .lpanel .sw{background:none;border-radius:0;padding:0 0 0 14px;gap:12px;border-left:1px solid rgba(var(--ink-rgb),.14)}
#mt .lpanel .sw small{display:none}#mt .lpanel .sw b{font-size:13px;white-space:nowrap}
#mt .lpanel>.row{grid-column:1/-1;justify-content:center!important;margin-top:8px;gap:8px}
#mt .lpanel>.row .chip{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 14px;font-size:12px}
#mt .lpanel>.row svg{width:14px;height:14px}
@media (min-width:1024px){
  #mt .demo{background:none;margin:0 auto;padding:0;font-size:11px;width:fit-content;opacity:.85}
  #mt .lvh b{font-size:26px}#mt .lvh span{font-size:13px;margin-top:2px}
  #mt .chip.z{height:38px}
  #mt .bd{gap:8px;padding-top:6px}
  #mt .bd.lv-live{align-items:center}
  /* 레이더: 화면 가로 정중앙(흐름 안에서 auto 마진), 크기는 높이 기준 + 좌우 패널과 겹치지 않는 폭까지 */
  #mt .orb{width:min(100%,640px,max(300px,calc(100vh - 335px)),calc(100vw - 2 * clamp(260px,22vw,320px) - 72px))}
  /* 위치 패널은 왼쪽 아래에 떠 있는 독립 영역(레이더 좌표와 무관) */
  #mt .lpanel{position:fixed;left:32px;bottom:104px;width:clamp(260px,22vw,320px);margin:0;grid-template-columns:1fr;gap:0;padding:14px 16px;z-index:3}
  #mt .lpanel .sw{border-left:none;border-top:1px solid rgba(var(--ink-rgb),.12);padding:10px 0 0;margin-top:10px}
  #mt .lpanel .sw small{display:block}
  #mt .lpanel>.row{justify-content:flex-start!important;margin-top:10px}
  #mt .bgart .s3{opacity:.4}#mt .bgart .s4{opacity:.6}
}
@media (max-width:1279px){#mt .bgart .cap{display:none}}
@media (max-width:1023px){#mt .orb{width:min(100%,max(300px,calc(100vh - 460px)))}}
@media (max-width:1023px){#mt .bgart .dots{display:none}}
@media (max-width:800px){
  #mt .mtop{display:flex;flex-wrap:wrap;justify-content:space-between;padding:12px 16px 2px;gap:10px}
  #mt .mtop .seg{order:3;flex:none;margin:0 auto}
  #mt .brand{font-size:15px}#mt .brand svg{width:30px;height:30px}
  #mt .ibt,#mt .av{width:38px;height:38px}
  #mt .bgart .s2{display:none}
}
@media (max-width:640px){
  #mt .demo{margin:2px 16px 0;padding:3px 10px;font-size:10.5px;line-height:1.3;border-radius:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #mt .loc .lt{display:none}#mt .gzh{display:none}
  #mt .bd{gap:6px;padding-top:6px}
  #mt .lvh b{font-size:22px}#mt .lvh span{font-size:12.5px;margin-top:2px}
  #mt .zr{gap:6px;flex-wrap:nowrap}
  #mt .chip.z{height:36px;padding:0 11px;gap:5px;font-size:12.5px}#mt .chip.z svg{display:none}
  #mt .pos{font-size:12px;margin:0!important}
  #mt .gzr .chip{height:30px;padding:0 14px;font-size:12px}
  #mt .orb{margin:0 auto;width:min(100%,max(270px,calc(100vh - 450px)))}
}
@media (max-width:400px){#mt .seg .st{display:none}#mt .seg button{padding:10px 16px;font-size:13px}#mt .chip.z{padding:0 12px;height:40px;font-size:12.5px}}
/* LIVE 모바일 레이아웃: 남는 높이를 레이더 영역이 전부 쓰고, 레이더는 그 영역 안에서 가로·세로 중 작은 쪽에 맞춰 1:1 */
#mt .orbw{display:contents}
@media (max-width:640px){
  #mt .bd.lv-live{gap:6px;padding:2px 8px 6px}
  #mt .bd.lv-live>:first-child{margin-top:0}#mt .bd.lv-live>:last-child{margin-bottom:0}
  #mt .bd.lv-live .orbw{display:flex;flex:1 1 0;min-height:290px;align-items:center;justify-content:center;container-type:size}
  #mt .bd.lv-live .orbw .orb{width:min(100cqw,100cqh);margin:0}
  #mt .bd.lv-live .orb .zl.me{font-size:10px;letter-spacing:-.01em}
  #mt .mtop{padding-bottom:6px}#mt .bd.lv-live .lvh{margin-top:2px}#mt .bd.lv-live .zr{margin-bottom:2px}
  #mt .bd.lv-live .lpanel{margin-top:0;padding:8px 14px;border-radius:22px}
  #mt .bd.lv-live .loc .pn{width:36px;height:36px}#mt .bd.lv-live .loc .pn svg{width:18px;height:18px}
  #mt .bd.lv-live .loc b{font-size:14px}#mt .bd.lv-live .loc small{margin-top:1px}
  #mt .bd.lv-live .lpanel>.row{margin-top:6px}
  #mt .bd.lv-live .lpanel>.row .chip{height:30px}
}


/* ===== 부드러운 전환: 버튼 상태·화면 전환·카드/시트 등장 ===== */
#mt button,#mt .chip,#mt .card,#mt .tg,#mt .tg::after,#mt .nav button,#mt .zl,#mt .orbu em{transition:background-color .28s ease,color .28s ease,border-color .28s ease,box-shadow .32s ease,transform .32s cubic-bezier(.22,1,.36,1),opacity .28s ease,left .3s ease}
#mt button:active,#mt .chip:active{transform:scale(.96)}
#mt .nav button:active{transform:scale(.97)}
@media (hover:hover){
  #mt .nav button:hover{background:rgba(var(--ink-rgb),.05)}
  #mt .nav button.on:hover{background:var(--on-bg)}
}
#mt.show{animation:mtin .45s cubic-bezier(.22,1,.36,1)}
@keyframes mtin{from{opacity:0}to{opacity:1}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
#mt .bd.vin{animation:fadein .28s ease-out}
@keyframes fadein{from{opacity:0}to{opacity:1}}
#mt .orbw.soft .orb{animation:orbsoft .35s ease-out}
@keyframes orbsoft{from{opacity:.6}to{opacity:1}}
#mt .vpop{animation:popin .26s cubic-bezier(.22,1,.36,1)}
@keyframes popin{from{opacity:0;margin-top:0}to{opacity:1;margin-top:10px}}
@media (prefers-reduced-motion:reduce){#mt *,#mt.show{animation-duration:.01ms!important;transition-duration:.01ms!important}}
/* 자동 매칭: 찾는 중 화면 — 가운데 큰 보라 구체 + 그라데이션 */
#mt .seek{--so:min(58vw,40dvh,260px);position:relative;min-height:calc(100dvh - 210px);display:flex;align-items:center;justify-content:center;text-align:center;padding:36px 0}
#mt .seek .stx{position:absolute;left:0;right:0;top:calc(50% + var(--so)/2 + 34px)}#mt .seek .stx h2{margin:0 0 6px}
#mt .sorb{position:relative;width:var(--so);aspect-ratio:1;border-radius:50%;
  background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.7),rgba(255,255,255,0) 42%),radial-gradient(circle at 50% 55%,rgba(var(--accent-rgb),.55),rgba(var(--accent2-rgb),.55) 55%,rgba(var(--accent2-rgb),.12) 100%);
  box-shadow:0 0 50px 12px rgba(var(--accent2-rgb),.45),inset 0 -18px 40px rgba(var(--accent-rgb),.25);animation:sbreath 2.6s ease-in-out infinite}
#mt .sorb i{position:absolute;inset:-8%;border-radius:50%;background:conic-gradient(from 0deg,rgba(var(--accent-rgb),0),rgba(var(--accent-rgb),.28),rgba(255,170,130,.22),rgba(var(--accent-rgb),0) 70%);filter:blur(16px);animation:sspin 5.5s linear infinite;z-index:-1}
@keyframes sbreath{50%{transform:scale(1.07)}}
@keyframes sspin{to{transform:rotate(360deg)}}
#mt .msw{display:flex;flex-direction:column;gap:12px}
@media (min-width:1024px){#mt .msw{width:min(560px,100%);margin:0 auto}}
/* ===== Desktop(1024+): 레퍼런스 구조 — 헤더(알림·프로필) / 중앙 제목·구역 / 큰 레이더 / 왼쪽 정보 카드 / 와이드 내비. 색은 기존 크림·라벤더·오렌지 ===== */
@media (min-width:1024px){
  #mt .mtop{max-width:none;display:flex;justify-content:space-between;align-items:center;padding:22px 48px 0}
  #mt .brand{font-size:21px}#mt .brand svg{width:42px;height:42px}
  #mt .tr{gap:14px}
  #mt .bell{width:48px;height:48px;border:none;background:none}
  #mt .bell svg{width:27px;height:27px}#mt .bell u{top:9px;right:11px;width:10px;height:10px}
  #mt .pfw{display:flex;align-items:center;gap:8px;padding:5px 14px 5px 5px;border:none;border-radius:999px;background:rgba(var(--surf),.65)}
  #mt .pfw .av{width:46px;height:46px;border:none;padding:0;background:rgba(var(--accent2-rgb),.28)}
  #mt .pfw svg{width:18px;height:18px;color:var(--ink)}
  #mt .chip.bk2{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;font-size:14px}
  #mt .chip.bk2 svg{width:18px;height:18px}
  #mt .bd.lv-live{max-width:none;display:grid;grid-template-columns:clamp(230px,18vw,300px) minmax(0,1fr) clamp(230px,18vw,300px);grid-template-rows:auto auto 1fr;column-gap:24px;row-gap:18px;align-items:center;padding:14px 48px 8px}
  #mt .bd.lv-live>*{margin:0!important}
  #mt .bd.lv-live .lvh{grid-column:1/-1;grid-row:1;display:flex;align-items:center;justify-content:center;gap:10px;position:relative}
  #mt .bd.lv-live .lvh b{display:inline;font-size:clamp(34px,3vw,46px);letter-spacing:-.03em}
  #mt .bd.lv-live .lvh span{display:none}
  #mt .vch{width:40px;height:40px;border:none;background:none;padding:0;display:flex;align-items:center;justify-content:center;color:var(--ink)}
  #mt .vch svg{width:26px;height:26px}
  #mt .vpop{position:absolute;top:100%;left:50%;transform:translateX(-50%);margin-top:10px;min-width:300px;padding:16px;border-radius:22px;background:rgba(var(--surf),.97);border:1px solid rgba(var(--ink-rgb),.1);box-shadow:0 14px 40px rgba(var(--shadow-rgb),.16);display:flex;flex-direction:column;gap:6px;text-align:left;z-index:6}
  #mt .vpop small{font-size:12px;color:var(--mute)}#mt .vpop b{font-size:18px;margin-bottom:8px}
  #mt .bd.lv-live .zr{grid-column:1/-1;grid-row:2;flex-direction:row;flex-wrap:nowrap;justify-content:center;gap:14px}
  #mt .bd.lv-live .chip.z{height:50px;padding:0 24px;border-radius:999px;font-size:16px;gap:9px;box-shadow:0 4px 14px rgba(var(--shadow-rgb),.06)}
  #mt .bd.lv-live .chip.z svg{width:18px;height:18px}
  #mt .bd.lv-live .chip.z small{font-size:15px}
  #mt .bd.lv-live .gzh,#mt .bd.lv-live .pos{display:none}
  #mt .bd.lv-live #sheetbox{grid-column:1;grid-row:1}
  #mt .bd.lv-live .orbw{display:flex;grid-column:2;grid-row:3;align-self:stretch;min-height:0;align-items:center;justify-content:center;container-type:size}
  #mt .bd.lv-live .orbw .orb{width:min(100cqw,100cqh);margin:0}
  #mt .bd.lv-live .orb i{border-color:rgba(var(--accent-rgb),.22)}
  #mt .bd.lv-live .orb i:nth-of-type(1){background:rgba(var(--accent2-rgb),.30)}
  #mt .bd.lv-live .orb i:nth-of-type(2){background:rgba(var(--accent2-rgb),.14)}
  #mt .bd.lv-live .orb i:nth-of-type(3){background:rgba(var(--accent2-rgb),.05)}
  #mt .bd.lv-live .orb .zl{font-size:clamp(13px,1vw,16px)}
  /* 데스크톱: 좌우 구역 라벨은 링 바깥(점 옆)에 두어 캐릭터와 겹치지 않게 */
  #mt .bd.lv-live .orb .zl.r.o{transform:translate(0,-50%)}
  #mt .bd.lv-live .orb .zl.l.o{transform:translate(-100%,-50%)}
  #mt .bd.lv-live .orbw{padding-bottom:14px}
  #mt .bd.lv-live .orb .zl.me{padding:0;border:none;background:none;color:var(--ink);font-weight:700;font-size:clamp(15px,1.15vw,19px)}
  #mt .bd.lv-live .orb .zl.me small{color:var(--ink);font-weight:700;margin-left:0}
  #mt .bd.lv-live .orb .zl.me small::before{content:' · '}
  #mt .bd.lv-live .orb .orbu em{font-size:clamp(11px,.85vw,14px)}
  #mt .bd.lv-live .orb .mel{font-size:clamp(13px,.95vw,16px)}
  /* 왼쪽 정보 카드 */
  #mt .wl{grid-column:1;grid-row:3;align-self:center;display:flex;flex-direction:column;gap:14px}
  #mt .wc{display:flex;flex-direction:column;padding:6px 8px 8px;border-radius:22px;background:rgba(var(--surf),.82);border:1px solid rgba(var(--ink-rgb),.08);box-shadow:0 12px 34px rgba(var(--shadow-rgb),.08)}
  #mt .wr{display:flex;align-items:center;gap:11px;width:100%;padding:11px 8px;border:none;background:none;font-family:inherit;color:var(--ink);text-align:left}
  #mt .wr+.wr{border-top:1px solid rgba(var(--ink-rgb),.1)}
  #mt .wr>div{flex:1;min-width:0}
  #mt .wr .pn{width:38px;height:38px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(var(--accent2-rgb),.3);color:var(--accent)}
  #mt .wr .pn svg{width:19px;height:19px}
  #mt .wr b{display:block;font-size:15px;font-weight:600}#mt .wr small{display:block;margin-top:1px;font-size:12px;color:var(--mute)}
  #mt .wr.wb{margin-top:3px;padding:8px 10px;border-radius:14px;border:1px solid rgba(var(--ink-rgb),.1);background:rgba(var(--surf),.9)}
  #mt .wr.wb>svg{width:17px;height:17px;flex:none}
  #mt .wc .tg{width:46px;height:27px}#mt .wc .tg::after{width:21px;height:21px}#mt .wc .tg.on::after{left:22px}
  #mt .wc .tg.on{background:var(--accent)}
  #mt .wx{display:flex;flex-wrap:wrap;gap:8px;padding:0 4px}
  #mt .wx .chip{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;font-size:12px;background:rgba(var(--surf),.5)}
  #mt .wx .chip svg{width:15px;height:15px}
  /* 하단 내비: 넓고 낮은 캡슐 */
  #mt .nav{width:min(70vw,1240px);margin-bottom:calc(24px + env(safe-area-inset-bottom));padding:8px;box-shadow:0 12px 34px rgba(var(--shadow-rgb),.12)}
  #mt .nav button{height:62px;font-size:19px;gap:12px}#mt .nav button svg{width:26px;height:26px}
  #sheetbox .sheet{bottom:132px}
  /* 배경 장식: 큰 라벤더(왼쪽) + 오렌지·라벤더(오른쪽 아래) + 얇은 곡선 두 줄만. 점 패턴·십자·문구는 뺀다 */
  #mt .bgart .s2,#mt .bgart .s3,#mt .bgart .dots,#mt .bgart .cap{display:none}
  #mt .bgart .ln path:nth-child(n+3){display:none}
  #mt .bgart .s1{left:-7%;top:6%;width:clamp(240px,30vw,520px);opacity:.55}
  #mt .bgart .s4{right:-4%;bottom:0;width:clamp(200px,24vw,420px);opacity:.7}
  #mt .bgart .s5{left:auto;right:7%;bottom:-9%;width:clamp(150px,14vw,260px);opacity:1}
}
@media (min-width:1024px) and (max-width:1279px){
  /* 태블릿 가로: 오른쪽 여백 열을 없애고 레이더에 폭을 준다 */
  #mt .bd.lv-live{grid-template-columns:230px minmax(0,1fr);column-gap:20px;padding:14px 32px 8px}
  #mt .mtop{padding:18px 32px 0}
}
/* 제목(전시장 이름)을 헤더 쪽으로 올림 */
@media (min-width:1024px){
  #mt .mtop{padding-top:16px}
  #mt .bd.lv-live{padding-top:0;row-gap:12px}
  #mt .bd.lv-live .lvh{margin-top:-6px!important}
}
/* 낮은 창(≈720px 이하): 시안 B — 좌우 200px 칸, 컴팩트 카드, 슬림 내비 */
@media (min-width:1024px) and (max-height:720px){
  #mt .bd.lv-live{grid-template-columns:230px minmax(0,1fr) 230px;row-gap:10px;padding-top:0}
  #mt .bd.lv-live .lvh b{font-size:28px}
  #mt .bd.lv-live .chip.z{height:38px;font-size:14px;padding:0 18px}
  #mt .wr{padding:7px 6px}#mt .wr .pn{width:32px;height:32px}
  #mt .wr b{font-size:13px}#mt .wx{display:none}
  #mt .nav{width:min(62vw,760px);margin-bottom:12px}
  #mt .nav button{height:48px;font-size:16px}
  #sheetbox .sheet{bottom:92px}
}
@media (min-width:1024px) and (max-height:780px){
  #mt .bd.lv-live .chip.z{height:44px;font-size:15px}
  #mt .bd.lv-live .lvh b{font-size:32px}
  #mt .wr{padding:8px 8px}
  #mt .nav button{height:54px;font-size:17px}
  #mt .nav{margin-bottom:16px}
  #sheetbox .sheet{bottom:112px}
}
#mt .lpanel>.row .chip.gzb{border-color:rgba(var(--accent-rgb),.55);color:var(--accent);font-weight:600}
@media (max-width:640px){#mt .gzh.gzd{display:block;font-size:11.5px;margin:0;padding:0 12px}}
/* ===== LIVE 프리미엄 정리: 레이더 중심 위계 ===== */
/* 구역 라벨: 테두리 안쪽에 붙여 정렬. 좌/우 라벨은 바깥 끝을 기준으로 안쪽으로 펼쳐서 잘리거나 점과 겹치지 않게 */
#mt .orb .zl.r{transform:translate(-100%,-50%)}
#mt .orb .zl.l{transform:translate(0,-50%)}
#mt .orb .zl small{font-size:.86em;font-weight:600;color:var(--accent);margin-left:6px;letter-spacing:0}
#mt .orb .zl.me{display:block;padding:3px 10px;border-radius:999px;background:rgba(var(--accent2-rgb),.38);border:1px solid rgba(var(--accent-rgb),.5);color:var(--ink)}
/* 중앙 캐릭터: 더 크게 + 부드러운 후광으로 다른 참여자와 구분 */
#mt .orb .meo{width:30%}
#mt .orb .meo canvas{position:relative}
#mt .orb .meo::before{content:'';position:absolute;inset:-16%;border-radius:50%;background:radial-gradient(circle,rgba(var(--accent2-rgb),.5) 0%,rgba(var(--accent2-rgb),.18) 55%,rgba(var(--accent2-rgb),0) 72%);pointer-events:none}
/* 하단 내비 배지: 글자를 가리지 않게 라벨 오른쪽 위로 */
#mt .nav u{top:8px;left:calc(50% + 26px)}
/* 하단 패널: 레이더보다 한 단계 조용하게 (그림자 약하게, 스위치는 포인트 컬러) */
#mt .lpanel{box-shadow:0 2px 10px rgba(var(--shadow-rgb),.05);background:rgba(var(--surf),.82)}
#mt .lpanel .tg.on{background:var(--accent)}
@media (max-width:640px){
  /* 배경 장식: 모서리에 하나만. 레이더 외곽선과 내비 뒤로는 안 들어오게 */
  #mt .bgart .s2,#mt .bgart .s3,#mt .bgart .s4,#mt .bgart .s5,#mt .bgart .ln{display:none}
  #mt .bgart .s1{left:auto;right:-16%;top:-6%;width:150px;opacity:.42;transform:scaleX(-1)}
  /* 터치 영역: 구역 칩과 패널 칩을 44pt 근처로 */
  #mt .chip.z{height:42px}
  #mt .bd.lv-live .lpanel>.row .chip{height:36px}
  #mt .bd.lv-live .lpanel{padding:10px 14px}
  #mt .bd.lv-live .lvh b{font-size:23px}
  #mt .orb .zl{font-size:11.5px}
  #mt .orb .zl small{display:none}
}
@media (max-width:640px) and (min-height:800px){
  #mt .bd.lv-live .lvh{margin-top:12px}
  #mt .bd.lv-live .zr{margin-bottom:10px}
  #mt .bd.lv-live .lpanel{padding:12px 16px}
  #mt .bd.lv-live .lpanel>.row{margin-top:8px}
  #mt .bd.lv-live .lpanel>.row .chip{height:38px}
}
@media (max-width:640px) and (max-height:700px){
  #mt .chip.z{height:38px}
  #mt .bd.lv-live .lpanel{padding:8px 14px}
  #mt .bd.lv-live .lpanel>.row .chip{height:30px}
  #mt .bd.lv-live .lvh b{font-size:22px}
}

`;
const tcssv=document.createElement('style');tcssv.id='em-themes';tcssv.textContent=themeCSS();document.head.appendChild(tcssv);
document.head.appendChild(css);
const root=document.createElement('div');root.id='mt';applyTheme(root,DEFAULT_THEME);document.body.appendChild(root);new MutationObserver(()=>{mountAll(root);requestAnimationFrame(declutter)}).observe(root,{childList:true});
// 표시 전용 겹침 보정: 캐릭터 좌표/유사도는 건드리지 않고, 이름표와 '나의 감정' 위치만 조정
function declutter(){
  const orb=root.querySelector('.orb');if(!orb)return;
  const O=orb.getBoundingClientRect(),W=O.width;if(!W)return;
  const rel=e=>{const r=e.getBoundingClientRect();return{l:r.left-O.left,t:r.top-O.top,r:r.right-O.left,b:r.bottom-O.top}};
  const hit=(a,b,g)=>a.l<b.r+g&&b.l<a.r+g&&a.t<b.b+g&&b.t<a.b+g;
  const us=[...orb.querySelectorAll('.orbu')],G=5;
  us.forEach(u=>{const e=u.querySelector('em');if(e)e.classList.remove('up','rt','lt','off')});
  const discs=us.map(u=>{const r=rel(u),g=(r.r-r.l)*.05;return{l:r.l-g,t:r.t-g,r:r.r+g,b:r.b+g,u}});
  const M=rel(orb.querySelector('.meo')),mel=orb.querySelector('.mel');
  const placed=[];
  if(mel){
    const ph=mel.offsetHeight||24,cs=[M.b+14,M.t-14-ph,M.b-ph*.7,M.t-ph*.3];let ok=false;
    for(const c of cs){mel.style.top=c+'px';const r=rel(mel);if(!discs.some(d=>hit(r,d,2))){ok=true;break}}
    if(!ok)mel.style.top=cs[2]+'px';
    placed.push(rel(mel));
  }
  // 구역 라벨: 캐릭터와 겹치면 링을 따라 위아래로 살짝 비켜 앉힌다 (표시만 조정)
  [...orb.querySelectorAll('.zl')].forEach(z=>{z.style.marginTop='';let best=0;
    for(const dy of [0,-12,12,-24,24,-36,36]){z.style.marginTop=dy+'px';const r=rel(z);
      if(r.l>=0&&r.r<=W&&!discs.some(d=>hit(r,d,2))&&!hit(r,M,0)&&!placed.some(p=>hit(r,p,2))){best=dy;break}}
    z.style.marginTop=best+'px'});
  const area=[...discs,{...M,l:M.l-10,t:M.t-10,r:M.r+10,b:M.b+10,u:null},...[...orb.querySelectorAll('.zl')].map(z=>({...rel(z),u:null}))];
  [...discs].sort((a,b)=>(b.r-b.l)-(a.r-a.l)).forEach(d=>{
    const e=d.u.querySelector('em');if(!e)return;
    for(const c of ['','up','rt','lt']){
      e.classList.remove('up','rt','lt');if(c)e.classList.add(c);
      const r=rel(e);
      if(r.l>=0&&r.r<=W&&!area.some(x=>x!==d&&hit(r,x,x.u?0:7))&&!placed.some(p=>hit(r,p,G))){placed.push(r);return}
    }
    e.classList.remove('up','rt','lt');e.classList.add('off');
  });
}
addEventListener('resize',()=>requestAnimationFrame(declutter));
let V='live',stack=[],ctx={},timers=[],USER=null,PROF=null;
const sb=window.sb;
async function loadProf(){
  if(!sb||!USER){PROF=null;return}
  const {data}=await sb.from('profiles').select('nickname').eq('id',USER.id).maybeSingle();PROF=data||{nickname:null};
}
if(sb){
  sb.auth.getSession().then(async({data})=>{USER=data.session?data.session.user:null;await loadProf();
    if(USER&&pr().joined){await loadExh();if(EXH)startBeat()}
    if(USER&&localStorage.getItem('em_open_match'))enter()});
  sb.auth.onAuthStateChange(async(ev,ses)=>{USER=ses?ses.user:null;if(ev==='SIGNED_IN'){await loadProf();if(localStorage.getItem('em_open_match'))enter()}if(ev==='SIGNED_OUT'){PROF=null;RQ=null;RU={};LK=null;KNOWN=null}});
}
function enter(o){root.classList.add('show');stack=[];ctx={};V=!USER?'login':(PROF&&PROF.nickname?'live':'nick');if(V==='live')localStorage.removeItem('em_open_match');if(o&&o.start&&V==='live')V='mstart';draw();if(V==='live')toLive();loadReq()}
const clr=()=>{timers.forEach(clearTimeout);timers=[]};
const go=(v,c={},push=true)=>{if(push)stack.push([V,ctx]);V=v;ctx=c;draw()};
const back=()=>{clr();const p=stack.pop();if(!p){root.classList.remove('show');return}V=p[0];ctx=p[1];draw()};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const jq=x=>JSON.stringify(x).replace(/&/g,'&amp;').replace(/'/g,'&#39;');
const U=id=>USERS.find(u=>u.id===id)||(LV&&LV.list.find(u=>u.id===id))||(DL&&DL.list.find(u=>u.id===id))||RU[id];
const myRecs=()=>{try{return JSON.parse(localStorage.getItem('em_chars')||'[]')}catch(e){return[]}};
const recObj=r=>({ov:r.ov||{},mv:(r.vec&&r.vec.motion)||null,v:r.vec?(r.vec.mood*2-1):0,a:r.asset||1,w:(r.vec&&r.vec.emotions)||{},int:r.vec?((r.vec.energy||0)+(r.vec.tension||0))/2:.5});
const kwsOf=u=>(u.kws&&u.kws.length?u.kws:Object.keys(u.w)).map(k=>`<span class="tag">${esc(k)}</span>`).join('');
const CV=(o,mode,px)=>{const ov=Object.assign(defaultOv(),o.ov||{});const m=o.mv||motionOf(o.w||{});const e=(o.int==null?.5:o.int);
  return `<canvas data-cv data-id="${+o.a||1}" data-mode="${mode}" data-ov='${jq(ov)}' data-m='${jq(m)}' data-en="${e}" data-mv="${o.v||0}" data-sp="${(.6+e*1.2).toFixed(2)}" data-fx="${autoFx(k=>(o.w||{})[k]||0)}" style="width:${px}"></canvas>`};

// ================= 대화 신청 · 채팅 · 공감 (서버) =================
// 로그인돼 있으면 서버(my_requests / my_matches / send_request / respond_request / send_message / card_likes)를 쓰고,
// 로그인 전(체험용)이면 예전 가짜 흐름을 그대로 쓴다.
const SRV=()=>!!(sb&&USER);
let RQ=null,RU={},LK=null,KNOWN=null;
const toR=r=>{const v=r.vec||{};return{id:r.other_user,real:true,name:esc(r.nickname||'익명'),cname:esc(r.char_name),a:r.asset||1,w:v.emotions||{},int:((v.energy||0)+(v.tension||0))/2,work:esc(r.work),text:esc(r.review||''),ov:r.ov||{},mv:v.motion||null,v:v.mood!=null?v.mood*2-1:0,kws:r.keywords||[],anon:!r.asset}};
async function loadReq(){
  if(!SRV())return false;
  try{
    const [a,b]=await Promise.all([sb.rpc('my_requests'),sb.rpc('my_matches')]);
    if(a.error||b.error)return false;
    const rq=a.data||[],mt=b.data||[];
    const sig=JSON.stringify([rq.map(r=>r.request_id+r.status+(r.match_id||'')),mt.map(r=>r.match_id+(r.last_at||''))]);
    const same=RQ&&RQ.sig===sig;
    RU={};rq.forEach(r=>{RU[r.other_user]=toR(r)});mt.forEach(r=>{RU[r.other_user]=toR(r)});
    RQ={rq,mt,sig,inc:rq.filter(r=>r.direction==='in'&&r.status==='pending')};
    const ids=new Set(RQ.inc.map(r=>r.request_id));
    if(KNOWN){const nw=RQ.inc.filter(r=>!KNOWN.has(r.request_id));
      if(nw.length)notify('req','대화 신청',nw.length>1?`새 신청 ${nw.length}개가 왔어요`:`${nw[0].is_anonymous?'익명':(nw[0].nickname||'누군가')}님이 대화를 신청했어요`,()=>openChatTab())}
    KNOWN=ids;
    updBadge();return !same;
  }catch(e){return false}
}
function updBadge(){
  const bt=root.querySelector('.nav button[data-v="chat"]');if(!bt)return;
  let u=bt.querySelector('u');const n=badgeN();
  if(!n){if(u)u.remove();return}
  if(!u){u=document.createElement('u');bt.appendChild(u)}u.textContent=n;
}
const reqOf=id=>RQ?RQ.rq.find(r=>r.other_user===id):null;
async function loadLikes(){if(!SRV()||LK)return;try{const {data}=await sb.from('card_likes').select('card_id');LK=new Set((data||[]).map(x=>x.card_id))}catch(e){LK=new Set()}}
async function toggleLike(u){
  await loadLikes();const had=LK.has(u.cid);
  const {error}=had?await sb.from('card_likes').delete().eq('card_id',u.cid).eq('user_id',USER.id):await sb.from('card_likes').insert({user_id:USER.id,card_id:u.cid});
  if(error)throw error;had?LK.delete(u.cid):LK.add(u.cid);
}
async function sendReq(u){
  const {error}=await sb.rpc('send_request',{p_to_user:u.id,p_to_card:u.cid||null,p_from_card:pr().cid||myRec().card_id||null,p_message:null});
  if(error)throw error;await loadReq();
}
const msgsHTML=()=>!ctx.loaded?'<p class="s">불러오는 중</p>':ctx.msgs.length?ctx.msgs.map(g=>`<div class="mg ${g.sender===(USER&&USER.id)?'mine':''}">${esc(g.body)}</div>`).join(''):'<p class="s">첫 메시지를 보내보세요</p>';
async function loadMsgs(){
  if(V!=='room'||!ctx.mid)return;const mid=ctx.mid;
  const {data,error}=await sb.from('messages').select('id,sender,body,created_at').eq('match_id',mid).order('id').limit(500);
  if(error||V!=='room'||ctx.mid!==mid)return;
  const last=data.length?data[data.length-1].id:0,same=ctx.loaded&&ctx.lastId===last&&ctx.msgs.length===data.length;
  ctx.msgs=data;ctx.lastId=last;ctx.loaded=true;if(!document.hidden)clearUn(mid);
  const ms=$('ms');if(!ms){draw();return}
  if(!same){ms.innerHTML=msgsHTML();ms.scrollTop=ms.scrollHeight}
}
function openSrvRoom(mid){
  const r=RQ&&RQ.mt.find(x=>x.match_id===mid);if(!r)return;
  clearUn(mid);go('room',{mid,other:toR(r),msgs:[],loaded:false,lastId:0});loadMsgs();
}
setInterval(()=>{
  if(document.hidden||!SRV()||!root.classList.contains('show'))return;
  if(V==='room'&&ctx.mid)loadMsgs();else loadReq().then(ch=>{if(ch&&V==='reqs')draw()});
},4000);
root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ci'&&!e.isComposing){e.preventDefault();const b=root.querySelector('[data-a="send"]');if(b)b.click()}});

// ================= 알림: 안 읽은 메시지 · 토스트 · 기기 팝업 (이 기기 설정) =================
// 앱(브라우저)이 열려 있을 때만 동작. 완전히 닫혀 있을 땐 못 받고, 다시 열면 대화 탭에 안 읽은 수가 보임.
const NK='em_notif';
const nset=()=>{try{return Object.assign({msg:true,req:true,pop:false},JSON.parse(localStorage.getItem(NK)||'{}'))}catch(e){return{msg:true,req:true,pop:false}}};
const nsave=o=>{try{localStorage.setItem(NK,JSON.stringify(o))}catch(e){}};
const ckey=()=>'em_nc_'+(USER?USER.id:''),ukey=()=>'em_un_'+(USER?USER.id:'');
const getUn=()=>{try{return JSON.parse(localStorage.getItem(ukey())||'{}')}catch(e){return{}}};
const setUn=o=>{try{localStorage.setItem(ukey(),JSON.stringify(o))}catch(e){}};
function clearUn(mid){const un=getUn();if(un[mid]){delete un[mid];setUn(un);updBadge()}}
function badgeN(){return SRV()?(RQ?RQ.inc.length:0)+Object.values(getUn()).reduce((a,b)=>a+b,0):INCOMING.filter(i=>!st.inc[i]).length}
const tcss=document.createElement('style');tcss.textContent='#emt{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:90;max-width:420px;margin:0 auto;background:rgba(27,26,25,.92);color:#fff;border-radius:18px;padding:12px 16px;font-size:14px;line-height:1.4;box-shadow:0 8px 30px rgba(0,0,0,.18);animation:emt .25s ease}#emt b{display:block;font-size:12px;opacity:.7;font-weight:500;margin-bottom:2px}@keyframes emt{from{opacity:0;transform:translateY(-12px)}}';document.head.appendChild(tcss);
let toastT=0;
function toast(title,body,onTap){
  const old=document.getElementById('emt');if(old)old.remove();clearTimeout(toastT);
  const d=document.createElement('div');d.id='emt';const b=document.createElement('b');b.textContent=title;d.appendChild(b);d.appendChild(document.createTextNode(body));
  d.onclick=()=>{d.remove();onTap&&onTap()};document.body.appendChild(d);toastT=setTimeout(()=>d.remove(),5000);
}
function notify(kind,title,body,onTap){
  if(!nset()[kind])return;
  if(document.hidden){
    if(nset().pop&&'Notification' in window&&Notification.permission==='granted'){
      try{const n=new Notification(title,{body,tag:'em-'+kind});n.onclick=()=>{window.focus();n.close();onTap&&onTap()}}catch(e){}
    }
  }else toast(title,body,onTap);
}
function openChatTab(){root.classList.add('show');clr();stack=[];ctx={};V='reqs';draw();loadReq().then(()=>{if(V==='reqs')draw()})}
async function openFromNotif(mid){openChatTab();await loadReq();openSrvRoom(mid)}
let nbusy=false;
async function pollNotif(){
  if(!SRV()||nbusy)return;nbusy=true;
  try{
    if(!RQ||!root.classList.contains('show'))await loadReq();
    const ck=ckey();let cur=localStorage.getItem(ck);
    if(cur===null){const {data}=await sb.from('messages').select('id').order('id',{ascending:false}).limit(1);localStorage.setItem(ck,String(data&&data[0]?data[0].id:0));return}
    const {data,error}=await sb.from('messages').select('id,match_id,sender,body').gt('id',+cur).neq('sender',USER.id).order('id').limit(200);
    if(error||!data||!data.length)return;
    const un=getUn();let last=+cur;const fresh=[];
    for(const m of data){last=Math.max(last,m.id);
      const inRoom=V==='room'&&ctx.mid===m.match_id&&root.classList.contains('show')&&!document.hidden;
      if(!inRoom){un[m.match_id]=(un[m.match_id]||0)+1;fresh.push(m)}}
    localStorage.setItem(ck,String(last));setUn(un);updBadge();
    if(fresh.length){
      const m=fresh[fresh.length-1],mt=RQ&&RQ.mt.find(x=>x.match_id===m.match_id);
      notify('msg',(mt&&mt.nickname)||'새 메시지',fresh.length>1?`새 메시지 ${fresh.length}개`:String(m.body).slice(0,40),()=>openFromNotif(m.match_id));
      if(V==='reqs'&&root.classList.contains('show'))draw();
    }
  }catch(e){}finally{nbusy=false}
}
setInterval(pollNotif,6000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pollNotif()});
const ntHTML=()=>{
  const ns=nset(),sup='Notification' in window,den=sup&&Notification.permission==='denied';
  const note=!sup?'이 브라우저는 지원하지 않아요 (아이폰은 홈 화면에 추가한 앱에서만 가능해요)':den?'브라우저 설정에서 알림을 허용해야 해요':'다른 탭·앱을 보는 중에도 팝업으로 알려줘요';
  return`<div class="sec">알림</div>
  <div class="sw"><div><b>메시지 알림</b><small>새 메시지가 오면 화면 위에 알려줘요</small></div>${tgl(ns.msg,'nt','msg')}</div>
  <div class="sw"><div><b>대화 신청 알림</b><small>누가 대화를 신청하면 알려줘요</small></div>${tgl(ns.req,'nt','req')}</div>
  <div class="sw"><div><b>기기 팝업 알림</b><small>${note}</small></div>${tgl(ns.pop,'nt','pop')}</div>
  <p class="s">알림은 이 기기에만 적용돼요. 앱을 완전히 닫으면 받을 수 없고, 다시 열면 대화 탭에 안 읽은 수가 보여요. 꺼도 안 읽은 수는 표시돼요.</p>`;
};

// ================= LIVE: 공간 참여 · 구역 · 원형 배치 · 신호 =================
const ZONES_MOCK=[{id:1,name:'입구'},{id:2,name:'중앙홀'},{id:3,name:'전시실'},{id:4,name:'로비'}];
let EXH=null,ZONES=ZONES_MOCK,LV=null,LVold=null,DL=null,beatT=0;
const PR0={joined:false,zone:null,share:false,accept:true,meet:false,pub:true};
const pr=()=>Object.assign({},PR0,st.pr||{});
const myRec=()=>{let a=[];try{a=JSON.parse(localStorage.getItem('em_chars')||'[]')}catch(e){}return a[a.length-1]||{}};
async function loadExh(){
  if(!sb)return;
  const rv=myRec().venue;
  if(EXH&&(!rv||EXH.id===rv.id))return;
  if(EXH===false&&!rv)return;
  try{
    let v=null;
    if(rv)v={id:rv.id,title:rv.name};
    else{const {data:e}=await sb.from('exhibitions').select('id,title,place,venue_id').eq('active',true).order('id').limit(1).maybeSingle();
      if(e&&e.venue_id)v={id:e.venue_id,title:e.place||e.title,exh:e.id}}
    if(v){
      if(EXH&&EXH.id!==v.id){ // 다른 공간으로 바뀜: 이전 공간 참여는 끝냄
        try{if(USER)await sb.rpc('presence_leave_v',{p_venue:EXH.id})}catch(_){}
        stopBeat();st.pr=Object.assign(pr(),{joined:false});save();LV=null;DL=null}
      EXH=v;const {data:z}=await sb.from('zones').select('id,name').eq('venue_id',v.id).eq('active',true).order('sort');ZONES=z||[]
    }else EXH=false
  }catch(_){EXH=false}
}
// --- 신호 기록 (실기기 점검용)
const BL_KEY='em_beatlog';
const blog=(k,m='')=>{try{const a=JSON.parse(localStorage.getItem(BL_KEY)||'[]');a.push({t:Date.now(),k,m});localStorage.setItem(BL_KEY,JSON.stringify(a.slice(-80)))}catch(e){}};
async function beat(why){
  if(!sb||!USER||!EXH)return;
  try{const {error}=await sb.rpc('presence_beat_v',{p_venue:EXH.id});blog(error?'err':'beat',error?error.message:why)}catch(e){blog('err',String(e))}
}
function stopBeat(){clearInterval(beatT);beatT=0}
function startBeat(){stopBeat();beat('start');beatT=setInterval(()=>beat('tick'),60000)}
document.addEventListener('visibilitychange',()=>{if(!pr().joined)return;if(document.hidden)blog('hidden');else{blog('visible');beat('visible');if(V==='live')poll()}});
addEventListener('online',()=>{if(pr().joined){blog('online');beat('online')}});
// --- 참여 / 종료
async function doJoin(){
  const p=Object.assign(pr(),ctx.jp||{},{zone:ctx.jz!==undefined?ctx.jz:pr().zone}),r=myRec();
  if(sb&&USER&&EXH){
    // 방문 단위 저장: 임시 방문 시작(또는 이어쓰기) → 카드 저장 → 방문 완료
    const row={work:r.work||(st.rev?st.rev.work:null)||null,artist:r.artist||null,work_note:r.note||null,review:r.text||(st.rev?st.rev.text:null)||null,keywords:r.kws||[],asset:r.asset,vec:r.vec,ov:r.ov||{},name:r.name,is_public:p.pub};
    let cid=r.card_id,vid=r.visit_id;
    if(cid){const {error}=await sb.from('cards').update(row).eq('id',cid);if(error)throw error}
    else{
      const {data:v,error:e1}=await sb.rpc('start_visit',{p_venue:EXH.id});if(e1)throw e1;vid=v;
      const {data:ex}=await sb.from('cards').select('id').eq('visit_id',vid).maybeSingle();
      if(ex){cid=ex.id;const {error}=await sb.from('cards').update(row).eq('id',cid);if(error)throw error}
      else{const {data:nc,error}=await sb.from('cards').insert(Object.assign({user_id:USER.id,venue_id:EXH.id,visit_id:vid},row)).select('id').single();if(error)throw error;cid=nc.id}
      const {error:e3}=await sb.rpc('complete_visit',{p_visit:vid});if(e3&&!/임시 기록이 없/.test(e3.message||''))throw e3;
      try{const a=JSON.parse(localStorage.getItem('em_chars')||'[]');if(a.length){a[a.length-1].visit_id=vid;a[a.length-1].card_id=cid;localStorage.setItem('em_chars',JSON.stringify(a))}}catch(_){}
    }
    const {error}=await sb.rpc('presence_join_v',{p_venue:EXH.id,p_zone:p.zone,p_card:cid,p_share:p.share,p_accept:p.accept,p_meet:p.meet});if(error)throw error;
    p.cid=cid;blog('join',p.share?'공유 켬':'공유 끔');
  }
  p.joined=true;st.pr=p;save();if(sb&&USER&&EXH)startBeat();
}
async function setPres(patch){
  st.pr=Object.assign(pr(),{},patch.local||{});save();
  if(sb&&USER&&EXH&&patch.db){const {error}=await sb.from('presence').update(patch.db).eq('user_id',USER.id).eq('venue_id',EXH.id);if(error)throw error}
}
// --- LIVE 조회
const toU=r=>{
  if(r.is_anonymous)return{id:r.user_id,real:true,anon:true,name:'익명',a:1,w:{},int:.5,work:null,text:'',ov:{},mv:null,v:0,zname:esc(r.zone_name||''),zid:r.zone_id,accept:r.accepting_requests,meet:r.open_to_meet,hidden:true,kws:[]};
  const v=r.vec||{};return{id:r.user_id,cid:r.card_id,real:true,name:esc(r.nickname||r.char_name||'이름 없음'),cname:esc(r.char_name),a:r.asset||1,w:v.emotions||{},int:((v.energy||0)+(v.tension||0))/2,work:esc(r.work),artist:esc(r.artist),text:esc(r.review||''),ov:r.ov||{},mv:v.motion||null,v:v.mood!=null?v.mood*2-1:0,zname:esc(r.zone_name||''),zid:r.zone_id,accept:r.accepting_requests,meet:r.open_to_meet,hidden:!r.review,kws:r.keywords||[]}};
const toD=r=>{const v=r.vec||{};return{id:r.user_id,cid:r.card_id,real:true,name:esc(r.nickname||r.char_name||'이름 없음'),cname:esc(r.char_name),a:r.asset||1,w:v.emotions||{},int:((v.energy||0)+(v.tension||0))/2,work:esc(r.work),artist:esc(r.artist),text:esc(r.review||''),ov:r.ov||{},mv:v.motion||null,v:v.mood!=null?v.mood*2-1:0,kws:r.keywords||[],at:r.visited_at}};
async function loadD(){
  if(V!=='disc')return;
  await loadExh();
  let list=[];
  if(sb&&USER&&EXH){try{const {data}=await sb.rpc('discover_cards',{p_venue:EXH.id});if(data)list=data.map(toD)}catch(e){}}
  DL={list,demo:!list.length};if(FAKE_USERS&&list.length)DL.list=list.concat(USERS.filter(u=>u.demo));if(V==='disc')draw();
}
async function poll(){
  if(V!=='live'||!pr().joined)return;
  let list=[],count=0;
  if(sb&&USER&&EXH){try{const [a,b]=await Promise.all([sb.rpc('live_now_v',{p_venue:EXH.id}),sb.rpc('live_count_v',{p_venue:EXH.id})]);
    if(a.data)list=a.data.map(toU);count=b.data||0}catch(e){}}
  const demo=!list.length,nreal=list.length;
  if(demo||FAKE_USERS){const Z=ZONES.length?ZONES:ZONES_MOCK;
    const pz=pr().zone,fk=USERS.map(u=>({u,k:hz(u.id+'#'+pz)})).sort((a,b)=>a.k-b.k).map(x=>x.u).slice(0,demo?7+(Math.abs(+pz||0)%3):14).map((u,i)=>{const zz=Z[(i+Math.floor(hz(u.id+'z'+pz)*3)+(Math.abs(+pz||0)))%Z.length];return Object.assign({},u,{demo:true,zid:zz.id,zname:zz.name})}); // 선택한 구역마다 다른 캐릭터·구역 배분
    list=demo?fk:list.concat(fk);count=(demo?0:count)+(FAKE_USERS?fk.length:0)}
  const sig=list.map(u=>u.id+'/'+u.zid).join()+'|'+count+'|'+demo;
  if(LV&&LV.sig===sig)return;
  LV={list,count,demo,sig};LVold=null;if(V==='live')draw();
}
setInterval(()=>{if(!document.hidden)poll()},10000);
// --- 원형 배치: 각도 = 구역 부채꼴, 거리는 유사도와 무관(고정 띠), 감정 유사도는 캐릭터 크기·선명도로 표현 (지도·GPS 아님). 평면도로 바꿀 땐 이 함수만 교체
const hz=k=>{let h=2166136261;for(const c of String(k)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return((h>>>0)%10000)/10000};
function layout(list,m){
  const zs=ZONES.map(z=>z.id),N=zs.length+1,sw=Math.PI*2/N,mz=pr().zone;
  const P=list.slice(0,14).map(u=>{const sd=u.demo?'@'+mz:'',sc=u.demo?Math.max(8,Math.min(95,sim(m,u)+(hz(u.id+'s'+mz)-.5)*50)):sim(m,u),zi=u.zid==null?zs.length:Math.max(0,zs.indexOf(u.zid));
    const r=.5+.22*hz(u.id+'r'+sd);
    const an=-Math.PI/2+zi*sw+(.14+.72*hz(u.id+sd))*sw;return{u,sc,x:Math.cos(an)*r,y:Math.sin(an)*r}});
  for(let it=0;it<24;it++)for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001;if(d<.3){const k=(.3-d)/2/d;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}}
  P.forEach(p=>{const d=Math.hypot(p.x,p.y)||.001;if(d>.78){p.x*=.78/d;p.y*=.78/d}if(d<.36){p.x*=.36/d;p.y*=.36/d}p.r=Math.hypot(p.x,p.y)});
  return P.sort((a,b)=>b.r-a.r);
}
// --- 시선(방향) 콘: 기기 방향 센서(나침반)로 콘을 중앙 기준으로 회전. 화면용 표시일 뿐 매칭·배치와 무관.
const GZ={h:null,on:false,na:false,off:false,denied:false,tried:false,abs:false,to:0,raf:0};
const touch=()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}};
const iosPerm=()=>typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function';
function gzHandle(e){
  let h=null;
  if(typeof e.webkitCompassHeading==='number')h=e.webkitCompassHeading;
  else if(e.alpha!=null){const ab=e.absolute||e.type==='deviceorientationabsolute';if(ab)GZ.abs=true;if(ab||!GZ.abs)h=(360-e.alpha)%360}
  if(h==null)return;
  GZ.denied=false;
  const p=GZ.h==null?h:GZ.h,d=(((h-p)%360)+540)%360-180;GZ.h=GZ.h==null?h:p+d*.35;
  if(!GZ.raf)GZ.raf=requestAnimationFrame(()=>{GZ.raf=0;const el=document.querySelector('#mt .gz');if(el&&GZ.h!=null)el.style.transform=`rotate(${GZ.h.toFixed(1)}deg)`;else if(!el&&V==='live'&&pr().joined&&LV)draw()});
}
function gzStart(){if(GZ.on||typeof DeviceOrientationEvent==='undefined')return;GZ.on=true;GZ.na=false;GZ.off=false;
  addEventListener('deviceorientationabsolute',gzHandle,true);addEventListener('deviceorientation',gzHandle,true);
  clearTimeout(GZ.to);GZ.to=setTimeout(()=>{if(GZ.h==null){gzStop(true);if(!iosPerm())GZ.na=true;if(V==='live')draw()}},2500)}
// 시선은 항상 자동으로 켜짐. iOS 는 권한 팝업이 '탭이 끝난 순간(click/touchend)'에서만 뜬다. pointerdown 에서 부르면 조용히 거부돼서 영영 안 켜졌다.
// 제스처로 인정되지 않아 실패하면 '거부'로 기록하지 않고 다음 탭에서 다시 시도한다. 진짜 '거부' 응답일 때만 안내를 띄운다.
let gzBusy=false;
function gzEnable(force){
  if(gzBusy||GZ.h!=null)return;
  if(!force&&(GZ.asked||!iosPerm()))return;
  gzBusy=true;GZ.denied=false;
  const run=()=>{gzStop(true);gzStart()},done=()=>{gzBusy=false;if(V==='live')draw()};
  if(iosPerm()){
    let p;try{p=DeviceOrientationEvent.requestPermission()}catch(e){gzBusy=false;return}
    p.then(r=>{GZ.asked=true;if(r==='granted')run();else GZ.denied=true}).catch(()=>{}).finally(done);
  }else{run();done()}
}
addEventListener('click',()=>{if(V==='live')gzEnable(false)},true);
addEventListener('touchend',()=>{if(V==='live')gzEnable(false)},true);
function gzStop(quiet){GZ.on=false;GZ.h=null;GZ.abs=false;clearTimeout(GZ.to);removeEventListener('deviceorientationabsolute',gzHandle,true);removeEventListener('deviceorientation',gzHandle,true);if(!quiet){GZ.off=true;if(V==='live')draw()}}
async function gzToggle(){
  if(GZ.on){gzStop();return}
  GZ.denied=false;
  if(iosPerm()){try{const r=await DeviceOrientationEvent.requestPermission();GZ.denied=r!=='granted'}catch(e){GZ.denied=true}}
  gzStart();draw();
}
// 대화방 정리(나가기): 이 기기에서 목록에서 숨김. 키 d:<캐릭터id> / m:<match_id>
const hidK=k=>!!(st.hid&&st.hid[k]);
const hideRoom=k=>{st.hid=st.hid||{};st.hid[k]=1;save()};
const accCard=(k,u,sub,a,v,badge)=>ctx.edit
  ?`<div class="card"><div class="row" style="align-items:center">${CV(u,"lite","44px")}<div style="flex:1"><b>${u.name}</b><br><span>${sub}</span></div><button class="chip" data-a="hide" data-v="${k}">나가기</button></div></div>`
  :`<button class="card" data-a="${a}" data-v="${v}"><div class="row" style="align-items:center">${CV(u,"lite","44px")}<div style="flex:1"><b>${u.name}</b>${badge||''}<br><span>${sub}</span></div></div></button>`;
const editBar=ks=>ks.length?`<div class="row" style="justify-content:flex-end">${ctx.edit&&ks.length>1?'<button class="chip" data-a="hideall" data-v="'+ks.join(',')+'">모두 나가기</button>':''}<button class="chip ${ctx.edit?'on':''}" data-a="tedit">${ctx.edit?'완료':'정리'}</button></div>`:'';
// ===== 매칭 시작: 캐릭터 완성 직후 "나와 닮은 사람 찾기" (체험용 계산: 감정 키워드·작품 기준) =====
const msPool=()=>{const seen={},out=[];[...(LV?LV.list.filter(u=>u.real&&!u.hidden):[]),...USERS].forEach(u=>{if(!seen[u.id]){seen[u.id]=1;out.push(u)}});return out};
const msReason=(m,u,odd)=>{if(odd)return'결이 다른 사람도 한 명 섞었어요. 새로운 시선을 만날 수 있어요.';
  const sh=Object.keys(m.w||{}).filter(k=>u.w&&u.w[k]);
  if(sh.length&&m.work&&u.work===m.work)return`둘 다 '${u.work}' 앞에서 '${sh[0]}'을(를) 느꼈어요.`;
  if(sh.length)return`둘 다 '${sh[0]}'을(를) 느꼈어요.`;
  if(m.work&&u.work===m.work)return`둘 다 '${u.work}'이(가) 오래 남았어요.`;
  return'감정의 결이 비슷해요.'};
const msResult=(m)=>{const rk=msPool().map(u=>({u,s:sim(m,u)})).sort((a,b)=>b.s-a.s),n=rk.length,r=ctx.round||0;
  if(ctx.mode==='group'){const i=(r*2)%Math.max(1,n-4),a=rk[i],b=rk[(i+1)%n],o=rk[Math.min(n-1,Math.floor(n/2)+r%3)];return{group:[a,b,o].filter(Boolean),odd:o&&o.u.id}}
  return{solo:[0,1,2,3,4].map(k=>rk[(r*5+k)%n])}};
const msCard=(m,x,odd)=>`<div class="card"><div class="row" style="align-items:center">${CV(x.u,"lite","52px")}<div style="flex:1"><b>${x.u.name}</b><br><span>${x.s}% 비슷해요 · 체험용 점수</span></div></div><span>${msReason(m,x.u,odd)}</span></div>`;
const mstartHTML=(m)=>{
  if(!ctx.mode)ctx.mode=Math.random()<.5?'solo':'group';
  if(ctx.ms==='seek')return shell('자동 매칭',`<div class="seek"><div class="sorb"><i></i></div><div class="stx"><h2>비슷한 감상을 찾는 중</h2><p class="s">감정 키워드와 작품을 맞춰보고 있어요</p></div></div>`,true,'auto');
  const R=msResult(m),selIds=Object.keys(ctx.sel||{}).filter(i=>ctx.sel[i]);
  const body=R.group?`<h2>이 3명이 어울려요</h2><p class="s">같이 이야기하면 좋을 그룹이에요.</p>${R.group.map(x=>msCard(m,x,x.u.id===R.odd)).join('')}
    <button class="btn" data-a="mgroup" data-v="${R.group.map(x=>x.u.id).join(',')}">그룹 대화 시작</button>`
   :`<h2>이 사람들과 닮았어요</h2>${R.solo.map(x=>msCard(m,x)+`<div class="row"><button class="chip" style="flex:1" data-a="mask" data-v="${x.u.id}">${st.sent[x.u.id]?'신청을 보냈어요':'대화 신청'}</button><button class="chip on" style="flex:1" data-a="room1" data-v="${x.u.id}">바로 대화</button><button class="chip ${(ctx.sel||{})[x.u.id]?'on':''}" style="flex:1" data-a="msel" data-v="${x.u.id}">${(ctx.sel||{})[x.u.id]?'✓ 선택됨':'선택'}</button></div>`).join('')}${selIds.length>1?`<button class="btn" data-a="mgroup" data-v="${selIds.join(',')}">선택한 ${selIds.length}명과 그룹 대화</button>`:selIds.length?'<p class="s">한 명 더 선택하면 그룹 대화를 시작할 수 있어요.</p>':'<p class="s">마음에 드는 사람을 여러 명 선택해서 함께 대화할 수도 있어요.</p>'}`;
  return shell('자동 매칭',`<div class="msw">${body}<div class="row"><button class="chip" style="flex:1" data-a="mredo">마음에 안 들어요 · 다시 찾기</button><button class="chip" style="flex:1" data-a="tab" data-v="live">레이더에서 더 둘러보기</button></div></div>`,true,'auto')};
// 가상 캐릭터(체험용)와의 신청·대화: 로그인(서버) 상태에서도 목록에 같이 보이도록 로컬 상태를 따로 읽는다
const demoReq=()=>{const now=Date.now();st.sentAt=st.sentAt||{};let ch=0;
  Object.keys(st.sent).forEach(id=>{if(st.sent[id]==='wait'&&now-(st.sentAt[id]||0)>3500){st.sent[id]='ok';ch=1}});if(ch)save();
  const ok=[...new Set([...Object.entries(st.sent).filter(([,x])=>x==='ok').map(([id])=>id),...Object.entries(st.inc).filter(([,x])=>x==='ok').map(([id])=>id)])].filter(id=>U(id)&&!U(id).real&&!hidK('d:'+id));
  const wt=Object.entries(st.sent).filter(([id,x])=>x==='wait'&&U(id)&&!U(id).real).map(([id])=>id);
  return{ok,wt}};
const tgl=(on,a,v)=>`<button class="tg ${on?'on':''}" data-a="${a}" ${v?`data-v="${v}"`:''}></button>`;
const zc=l=>{const c={};l.forEach(u=>{c[u.zid]=(c[u.zid]||0)+1});return c};
const orbHTML=(m,L)=>{
  const p=pr(),P=layout(L.list,m),zs=ZONES,N=zs.length+1,sw=Math.PI*2/N;
  const cn=zc(L.list),mi=zs.findIndex(z=>z.id===p.zone);
  const gz=GZ.h==null?'':`<svg class="gz" viewBox="0 0 100 100" style="transform:rotate(${GZ.h.toFixed(1)}deg)"><defs><radialGradient id="gzg" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse"><stop offset=".18" style="stop-color:rgb(var(--accent-rgb));stop-opacity:.42"/><stop offset="1" style="stop-color:rgb(var(--accent-rgb));stop-opacity:.08"/></radialGradient></defs><path d="M50 50 L25 6.7 A50 50 0 0 1 75 6.7 Z" fill="url(#gzg)"/></svg>`;
  const wedge=mi<0?'':(()=>{const a0=-Math.PI/2+mi*sw,a1=a0+sw,pt=a=>`${50+Math.cos(a)*49.4} ${50+Math.sin(a)*49.4}`;return`<svg class="wdg" viewBox="0 0 100 100"><path class="fl" d="M50 50 L${pt(a0)} A49.4 49.4 0 0 1 ${pt(a1)} Z"/><path d="M${pt(a0)} A50 50 0 0 1 ${pt(a1)}"/></svg>`})();
  const spk=`<svg class="spk" viewBox="0 0 100 100">${Array.from({length:N},(_,i)=>{const a=-Math.PI/2+i*sw;return`<path d="M50 50 L${50+Math.cos(a)*49.4} ${50+Math.sin(a)*49.4}"/>`}).join('')}</svg>`;
  const zds=zs.map((z,i)=>{const an=-Math.PI/2+i*sw+sw/2,c=cn[z.id]||0,mine=z.id===p.zone,d=mine?13:c?8+Math.min(c,5):7;return`<b class="zd ${mine?'me':c?'on':''}" style="left:${50+Math.cos(an)*50}%;top:${50+Math.sin(an)*50}%;width:${d}px;height:${d}px"></b>`}).join('');
  const zl=zs.map((z,i)=>{const an=-Math.PI/2+i*sw+sw/2,c=Math.cos(an),sd=c>.35?'r':c<-.35?'l':'c',wd=WIDE.matches,rad=sd==='c'?42:(wd?56:47);return`<span class="zl ${sd}${wd&&sd!=='c'?' o':''} ${z.id===p.zone?'me':''}" style="left:${50+c*rad}%;top:${50+Math.sin(an)*rad}%">${z.name} ${cn[z.id]||0}${z.id===p.zone?'<small>내 위치</small>':''}</span>`}).join('');
  const us=P.map(q=>{const sv=Math.pow(Math.min(1,Math.max(0,(q.sc-15)/55)),.9),w=9.5+12.9*sv,op=(.62+.38*sv).toFixed(2),dl=(hz(q.u.id+'d')*6).toFixed(1);
    return`<button class="orbu" data-a="orb" data-v="${q.u.id}" style="left:${50+q.x*50}%;top:${50+q.y*50}%;width:${w.toFixed(1)}%;opacity:${op};animation-delay:-${dl}s">${CV(q.u,'lite','100%')}<em>${q.u.name}</em></button>`}).join('');
  return`<div class="orb">${wedge}${spk}${gz}<i style="width:44%;height:44%"></i><i style="width:76%;height:76%"></i><i style="width:100%;height:100%"></i>${zds}${zl}<div class="meo ${p.share?'':'hid'}">${CV(m,'full','100%')}</div><span class="mel">나의 감정</span>${us}</div>`;
};
const sheetHTML=(m)=>{
  const u=LV&&ctx.sel?LV.list.find(x=>String(x.id)===String(ctx.sel)):null;if(!u)return'';
  return`<div class="sheet"><div style="display:flex;gap:12px;align-items:center">${CV(u,'lite','64px')}<div style="flex:1;min-width:0"><b>${u.name}</b>${u.cname?` <span class="tag">${u.cname}</span>`:''}<div class="row" style="gap:4px;margin-top:4px">${kwsOf(u)}</div></div></div>
  <p>${u.text?u.text:'<span style="color:var(--mute)">감상은 비공개예요</span>'}</p>
  <div class="row" style="align-items:center"><span class="tag">${u.zname||'구역 미공개'}</span>${u.accept===false?'<span class="tag">대화 신청 받지 않음</span>':''}</div>
  <div class="row"><button class="chip" data-a="orbno">닫기</button><button class="chip on" data-a="user" data-v="${u.id}">감상 보기 · 대화 신청</button></div></div>`;
};
const locHTML=()=>{const z=ZONES.find(x=>x.id===pr().zone);return`<div class="loc"><span class="pn">${ICO.pin}</span><div><b>${z?z.name:'구역을 선택해 주세요'}</b><small><span class="lt">${EXH&&EXH.title?EXH.title:'(임시) 빛과 시간 전'} · </span>이 구역 ${(z&&LV&&zc(LV.list)[z.id])||0}명</small></div></div>`};
const WIDE=matchMedia('(min-width:1024px)');
if(WIDE.addEventListener)WIDE.addEventListener('change',()=>{if(V==='live'&&root.classList.contains('show'))draw()});
// 데스크톱 전용 왼쪽 정보: 현재 위치 · 위치 공유 · 전시장 위치 선택 (카드) + 보조 기능(감상 둘러보기·연결 점검·참여 종료)
const wideLeft=(p,L)=>{const z=ZONES.find(x=>x.id===p.zone);
  return`<div class="wl"><div class="wc"><div class="wr"><span class="pn">${ICO.pin}</span><div><b>현재 위치</b><small>${z?z.name:'구역을 선택해 주세요'}</small></div></div><div class="wr"><span class="pn">${ICO.live}</span><div><b>${p.share?'위치 공유 중':'위치 공유 꺼짐'}</b></div>${tgl(p.share,'share')}</div><button class="wr wb" data-a="venue"><span class="pn">${ICO.pin}</span><div><b>전시장 위치 선택</b></div>${ICO.chevr}</button></div><div class="wx"><button class="chip" data-a="seg" data-v="disc">${ICO.disc}감상 둘러보기</button><button class="chip" data-a="dbg">${ICO.live}연결 점검</button><button class="chip" data-a="leave">${ICO.exit}참여 종료</button></div></div>`};
const venueMenu=()=>`<div class="vpop"><small>현재 전시장</small><b>${EXH&&EXH.title?EXH.title:'(임시) 빛과 시간 전'}</b><button class="chip" data-a="close">EMOTION MAKER에서 전시장 바꾸기</button></div>`;
const liveHTML=(m)=>{
  const p=pr(),L=LV||LVold;
  if(!p.joined){
    const jp=ctx.jp=ctx.jp||{share:p.share,pub:p.pub,accept:p.accept,meet:p.meet},jz=ctx.jz!==undefined?ctx.jz:p.zone;
    return`<h2>이 공간에 참여해요</h2><p class="s">참여해도 나는 숨은 채로 둘러볼 수 있어요.</p>
    <b style="font-size:14px">지금 어느 구역에 있어요?</b>
    <div class="row">${ZONES.map(z=>`<button class="chip ${jz===z.id?'on':''}" data-a="jz" data-v="${z.id}">${z.name}</button>`).join('')}</div>
    <div class="sw"><div><b>내 위치 공유</b><small>켜면 다른 사람의 LIVE에 내가 보여요</small></div>${tgl(jp.share,'jt','share')}</div>
    <div class="sw"><div><b>감상 카드 공개</b><small>꺼도 캐릭터는 보이고 감상 글만 가려져요</small></div>${tgl(jp.pub,'jt','pub')}</div>
    <div class="sw"><div><b>대화 신청 받기</b></div>${tgl(jp.accept,'jt','accept')}</div>
    <div class="sw"><div><b>실제 만남 가능</b></div>${tgl(jp.meet,'jt','meet')}</div>
    <p class="s">공유를 켜도 구역 이름만 공개돼요. 정확한 위치는 저장되지 않아요.</p>
    <button class="btn" data-a="join">LIVE 둘러보기</button><p class="s" id="lmsg">${ctx.msg||''}</p>`;
  }
  if(!LV)setTimeout(poll,0);
  if(!L)return`<h2>불러오는 중</h2><div class="pulse"></div>`;
  if(!GZ.tried&&!GZ.on&&!GZ.na&&!GZ.off&&typeof DeviceOrientationEvent!=='undefined'){GZ.tried=true;setTimeout(gzStart,0)}
  const cnt=L.demo?'':`현재 <em>${L.count}</em>명이 이곳에 있어요`;
  return`<div class="lvh"><b>${EXH&&EXH.title?EXH.title:'(임시) 빛과 시간 전'}</b>${WIDE.matches?`<button class="vch" data-a="venue" aria-label="전시장 선택">${ICO.chev}</button>${ctx.vpop?venueMenu():''}`:''}<span>${cnt?ICO.users+cnt:""}</span></div>
  <div class="row zr">${ZONES.map(z=>`<button class="chip z ${p.zone===z.id?'on':''}" data-a="zone" data-v="${z.id}">${zico(z.name)}${z.name} <small>${zc(L.list)[z.id]||0}</small></button>`).join('')}</div>
  <p class="s pos" style="margin:4px 0">${(()=>{const z=ZONES.find(x=>x.id===p.zone);return z?`내 위치 ${z.name} · 이 구역 ${zc(L.list)[z.id]||0}명 · 눌러서 위치 바꾸기`:'구역을 눌러 내 위치를 알려주세요'})()}</p>
  ${iosPerm()&&GZ.h==null&&!GZ.na?`<p class="s gzh${GZ.denied?' gzd':''}">${GZ.denied?'방향 접근이 꺼져 있어요. Safari를 완전히 닫았다가 다시 열어 허용해 주세요':'화면을 한 번 탭하면 시선이 켜져요'}</p>`:''}
  <div class="orbw">${orbHTML(m,L)}</div><div id="sheetbox">${sheetHTML(m)}</div>
  ${WIDE.matches?wideLeft(p,L):`<div class="lpanel">${locHTML()}<p class="s">${p.share?'내 구역 이름만 다른 사람에게 보여요':'지금은 숨은 채로 둘러보는 중이에요'}</p>
  <div class="sw"><div><b>내 위치 공유</b><small>끄면 다른 사람의 LIVE에 내가 보이지 않아요</small></div>${tgl(p.share,'share')}</div>
  <div class="row" style="justify-content:center">${touch()&&GZ.h==null&&!GZ.na&&typeof DeviceOrientationEvent!=='undefined'?`<button class="chip gzb" data-a="gazeon">${ICO.disc}${GZ.denied?'방향 허용 필요':'방향 켜기'}</button>`:''}<button class="chip" data-a="dbg">${ICO.live}연결 점검</button><button class="chip" data-a="leave">${ICO.exit}참여 종료</button></div></div>`}`;
};
const hms=t=>new Date(t).toLocaleTimeString('ko-KR',{hour12:false});
const dbgHTML=()=>{
  let a=[];try{a=JSON.parse(localStorage.getItem(BL_KEY)||'[]')}catch(e){}
  let prev=null;const lines=a.map(x=>{let g='';if(x.k==='beat'||x.k==='err'){if(prev)g=` (+${Math.round((x.t-prev)/1000)}초)`;prev=x.t}return`${hms(x.t)}  ${x.k}${x.m?' '+x.m:''}${g}`}).slice(-24).reverse();
  const last=[...a].reverse().find(x=>x.k==='beat');
  return`<p class="s">신호는 앱이 보이는 동안 1분마다 가요. 화면을 잠그면 멈출 수 있어요.</p>
  <div class="dbg">마지막 신호: ${last?hms(last.t)+' ('+Math.round((Date.now()-last.t)/1000)+'초 전)':'없음'}\n참여 중: ${pr().joined?'예':'아니요'} · 위치 공유: ${pr().share?'켬':'끔'}\n서버 기록: ${ctx.srv||'(아래 버튼으로 확인)'}</div>
  <div class="row"><button class="chip" data-a="dbgbeat">지금 신호 보내기</button><button class="chip" data-a="dbgsrv">서버 기록 보기</button><button class="chip" data-a="dbgclr">기록 지우기</button></div>
  <div class="dbg">${lines.join('\n')||'기록이 없어요'}</div>`;
};

// 하단 내비: LIVE / 대화 / MY. tab 을 주면 최상위 화면(뒤로가기 없음 + 하단 내비), 안 주면 하위 화면(뒤로가기)
const NAV=[['live','LIVE'],['chat','대화'],['auto','자동 매칭']];
// --- 아이콘·로고·배경 (모두 인라인 SVG, 색은 CSS 변수)
const SV=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO={
  pin:SV('<path d="M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>'),
  frame:SV('<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  sofa:SV('<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v4H3z"/><path d="M6 17v2M18 17v2"/>'),
  users:SV('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.2"/><path d="M16 14.2c2.9.3 5 2.6 5 5.8"/>'),
  bell:SV('<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>'),
  live:SV('<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/>'),
  chat:SV('<path d="M4 5h16v11H9l-5 4z"/>'),
  disc:SV('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  me:SV('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>'),
  exit:SV('<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>'),
  bars:SV('<path d="M6 20v-8M12 20V5M18 20v-6"/>'),
  spark:SV('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>'),
  chev:SV('<path d="M6 9l6 6 6-6"/>'),
  chevr:SV('<path d="M9 6l6 6-6 6"/>'),
  layers:SV('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5"/>')
};
const zico=n=>/전시/.test(n)?ICO.frame:/로비/.test(n)?ICO.sofa:ICO.pin;
const LOGO='<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="15" cy="14" r="9" fill="var(--art1)"/><circle cx="26" cy="22" r="8" fill="var(--accent)"/><circle cx="13" cy="29" r="5.5" fill="var(--art3)"/></svg>';
const ART=`<div class="bgart" aria-hidden="true"><svg class="s1" viewBox="0 0 300 340"><path d="M0 70C40 8 150 -6 220 44c70 50 90 140 40 210-40 56-120 80-190 70L0 330z"/></svg><svg class="s2" viewBox="0 0 260 220"><path d="M0 200 200 20l34 4-60 130z"/></svg><svg class="s3" viewBox="0 0 480 420"><path d="M480 80C380 90 300 150 250 250 215 320 150 380 90 420h390z"/></svg><svg class="s4" viewBox="0 0 360 300"><path d="M360 40C290 30 220 80 190 150 165 205 120 250 60 300h300z"/></svg><svg class="s5" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50"/></svg><svg class="ln" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path vector-effect="non-scaling-stroke" d="M0 650C110 530 190 450 262 412"/><path vector-effect="non-scaling-stroke" d="M1000 540C900 570 840 680 818 770"/><path vector-effect="non-scaling-stroke" d="M30 330h14M37 323v14"/><path vector-effect="non-scaling-stroke" d="M968 120h14M975 113v14"/><path vector-effect="non-scaling-stroke" d="M940 150h40M952 162h28M964 174h16"/></svg><svg class="dots" viewBox="0 0 120 120"><defs><pattern id="dp" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3"/></pattern></defs><rect width="120" height="120" fill="url(#dp)"/></svg><span class="cap">REAL-TIME<br>EMOTION<br>MATCHING</span></div>`;

const navHTML=t=>{const n=badgeN();return`<nav class="nav">${NAV.map(([k,l])=>`<button class="${t===k?'on':''}" data-a="tab" data-v="${k}">${ICO[k==='my'?'layers':k==='auto'?'spark':k]}<span>${l}</span>${k==='chat'&&n?`<u>${n}</u>`:''}</button>`).join('')}</nav>`};
const segHTML=x=>`<div class="seg"><span class="st"><i></i>LIVE</span><button class="${x==='live'?'on':''}" data-a="seg" data-v="live">LIVE MATCHING</button><button class="${x==='disc'?'on':''}" data-a="seg" data-v="disc">DISCOVER</button></div>`;
const topHTML=sub=>{const sb=(k,ic,l)=>`<button class="ibt ${sub===k?'on':''}" data-a="seg" data-v="${k}" aria-label="${l}" title="${l}">${ic}</button>`;const tr=WIDE.matches?(()=>{const mm=me(),n=badgeN();return(sub==='disc'?`<button class="chip bk2" data-a="seg" data-v="live">${ICO.live}레이더로</button>`:'')+`<button class="ibt bell" data-a="tab" data-v="chat" aria-label="알림">${ICO.bell}${n?'<u></u>':''}</button><button class="pfw" data-a="tab" data-v="my" aria-label="프로필"><span class="av">${mm?CV(mm,'lite','100%'):''}</span>${ICO.chev}</button>`})():`${sb('live',ICO.live,'LIVE MATCHING')}${sb('disc',ICO.disc,'DISCOVER')}`;
  return`<div class="mtop"><div class="brand">${LOGO}<b>EMOTION MATCH</b></div><div class="tr">${tr}</div></div>`};
const shell=(title,body,nd,tab,sub)=>`${ART}${tab==='live'?topHTML(sub):`<div class="hd">${tab?'<span style="width:36px"></span>':'<button class="bk" data-a="back">←</button>'}<b>${title}</b></div>`}${nd?'':'<div class="demo">체험용 · 화면 속 다른 사람은 모두 테스트 데이터예요.</div>'}<div class="bd${tab?' wn':''}${tab==='live'?' lv-'+sub:''}">${body}</div>${tab?navHTML(tab):''}`;
const toLive=()=>{if(V==='live')loadExh().then(()=>{if(V==='live')draw()})};
function sendCode(em,again){
  $('lmsg').textContent='보내는 중…';
  sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname}}).then(({error})=>{
    if(error){ctx.msg='보내지 못했어요: '+error.message;if($('lmsg'))$('lmsg').textContent=ctx.msg;return}
    ctx.otp=em;ctx.msg=again?'코드를 다시 보냈어요.':'';draw()});
}
let vbusy=false;
async function doVerify(){
  const c=$('cd'),code=c?c.value.trim():'';if(vbusy||code.length<6||!ctx.otp)return;
  vbusy=true;$('lmsg').textContent='확인하는 중…';
  try{
    const {data,error}=await sb.auth.verifyOtp({email:ctx.otp,token:code,type:'email'});
    if(error||!data||!data.session){$('lmsg').textContent='코드가 맞지 않거나 만료됐어요. 다시 확인하거나 새 코드를 받아주세요.';c.value='';c.focus();return}
    USER=data.session.user;await loadProf();ctx={};V=PROF&&PROF.nickname?'live':'nick';if(V==='live')localStorage.removeItem('em_open_match');draw();toLive();
  }catch(e){const l=$('lmsg');if(l)l.textContent='확인하지 못했어요: '+(e.message||e)}
  finally{vbusy=false}
}
let drawV=null,softNext=false;
function draw(){const pv=drawV;draw0();drawV=V;
  const bd=root.querySelector('.bd'),ob=root.querySelector('.orbw');
  if(bd&&pv!==null&&pv!==V){bd.classList.add('vin');setTimeout(()=>bd.classList.remove('vin'),700)}
  if(softNext&&ob){ob.classList.add('soft');setTimeout(()=>ob.classList.remove('soft'),600)}softNext=false}
function draw0(){
  if(V==='login'){
    if(ctx.otp){
      root.innerHTML=shell('로그인',`<h2>메일로 온 6자리 코드</h2><p class="s">${ctx.otp}로 보냈어요. 코드를 입력하면 바로 들어와요.</p>
      <input type="text" id="cd" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000" style="letter-spacing:.4em;text-align:center;font-size:24px;width:100%;border:none;border-radius:16px;background:rgba(var(--surf),.8);padding:14px;font-family:inherit;outline:none">
      <button class="btn" data-a="verify">확인</button>
      <p class="s" id="lmsg">${ctx.msg||''}</p>
      <p class="s"><span data-a="resend" style="text-decoration:underline">코드 다시 받기</span> · <span data-a="chmail" style="text-decoration:underline">이메일 바꾸기</span></p>`);
      setTimeout(()=>{const c=$('cd');if(c){c.focus();c.oninput=()=>{c.value=c.value.replace(/\D/g,'').slice(0,6);if(c.value.length===6)doVerify()}}},0);return}
    root.innerHTML=shell('로그인',`<h2>이메일로 시작해요</h2><p class="s">비밀번호 없이, 메일로 온 6자리 코드를 입력하면 들어와요.</p>
    <input type="email" id="em" placeholder="이메일 주소" autocomplete="email" style="width:100%;border:none;border-radius:16px;background:rgba(var(--surf),.8);padding:14px;font-size:16px;font-family:inherit;outline:none">
    <button class="btn" data-a="sendlink">코드 받기</button><p class="s" id="lmsg">${ctx.msg||''}</p>`);return}
  if(V==='nick'){
    const m0=me();
    root.innerHTML=shell('프로필',`<h2>다른 사람에게 보일 이름</h2><p class="s">실명이 아니어도 돼요. 언제든 바꿀 수 있어요.</p>
    <input type="text" id="nk" maxlength="16" value="${m0&&m0.name&&m0.name!=='이름 없는 감정'?m0.name:''}" placeholder="닉네임">
    <button class="btn" data-a="nickok">저장</button><p class="s" id="lmsg">${ctx.msg||''}</p>`);return}
  const m=me();let h='';
  if(!m){root.innerHTML=shell('EMOTION MATCH','<h2>먼저 감정 캐릭터를 만들어요</h2><button class="btn" data-a="close">돌아가기</button>');return}
  if(V==='live'){
    root.innerHTML=shell('LIVE',liveHTML(m),pr().joined&&LV&&!LV.demo,'live','live');
  }else if(V==='dbg'){
    root.innerHTML=shell('연결 점검',dbgHTML(),true);
  }else if(V==='disc'){
    if(!DL){setTimeout(loadD,0);root.innerHTML=shell('LIVE','<h2>불러오는 중</h2><div class="pulse"></div>',false,'live','disc');return}
    const src=DL.demo?USERS:DL.list;
    const l=src.map(u=>[u,sim(m,u)]).sort((a,b)=>b[1]-a[1]);
    const head=DL.demo?'':`${EXH&&EXH.title?EXH.title:'이 공간'}을 다녀간 사람들의 감상이에요 · 비슷한 순서`;
    root.innerHTML=shell('LIVE',`<p class="s">${head}</p><div class="grid">${l.map(([u,s])=>`<button class="u" data-a="user" data-v="${u.id}">${CV(u,"lite","100%")}<b>${u.name}</b><div>${kwsOf(u)}</div><span class="pc">${s}%</span></button>`).join('')}</div>
    <details class="card"><summary style="font-size:13px;color:var(--mute)">체험용 점수가 뭐예요?</summary><p class="s" style="text-align:left;margin-top:8px">${SIM_NOTE}</p></details>`,false,'live','disc');
  }else if(V==='user'&&U(ctx.id)&&U(ctx.id).real){
    const u=U(ctx.id),s=Object.keys(u.w).length?sim(m,u):null,liked=!!(LK&&u.cid&&LK.has(u.cid)),q=reqOf(u.id);
    if(!LK&&u.cid)loadLikes().then(()=>{if(V==='user'&&ctx.id===u.id)draw()});
    const bt=(t,x='',dis)=>`<button class="btn" style="flex:2" ${x} ${dis?'disabled':''}>${t}</button>`;
    let act;
    if(q&&q.status==='accepted'&&q.match_id)act=bt('대화 열기',`data-a="mroom" data-v="${q.match_id}"`);
    else if(q&&q.direction==='in'&&q.status==='pending')act=bt('받은 신청 보기','data-a="tab" data-v="chat"');
    else if(q&&q.direction==='out'&&q.status==='pending')act=bt('신청을 보냈어요','',1);
    else if(q&&q.direction==='out'&&q.status==='declined'&&Date.now()-new Date(q.created_at)<7*864e5)act=bt('지금은 신청할 수 없어요','',1);
    else if(u.accept===false)act=bt('대화 신청을 받지 않아요','',1);
    else act=bt('대화 신청','data-a="ask"');
    root.innerHTML=shell(u.name,`<div class="me">${CV(u,"full","min(46vw,200px)")}<b>${u.name}</b><div class="row" style="justify-content:center">${kwsOf(u)}</div>${s!=null?`<span class="pc">${s}% 비슷해요 · 체험용 점수</span>`:''}</div>
    <div class="card"><span>${u.work?'인상 깊었던 작품 · '+u.work:'남긴 마음'}</span><b style="font-weight:500;line-height:1.5">${u.text||'<span style="color:var(--mute)">감상은 비공개예요</span>'}</b></div>
    <div class="row">${u.cid?`<button class="btn g" style="flex:1" data-a="like">${liked?'♥ 공감했어요':'♡ 공감'}</button>`:''}${act}</div>
    <p class="s" id="lmsg">${ctx.msg||'상대가 수락하기 전에는 대화가 열리지 않고, 개인정보는 보이지 않아요.'}</p>`,true);
  }else if(V==='user'){
    const u=U(ctx.id);if(!u){back();return}const s=sim(m,u),liked=st.liked.includes(u.id),sent=st.sent[u.id];
    root.innerHTML=shell(u.name,`<div class="me">${CV(u,"full","min(46vw,200px)")}<b>${u.name}</b><div class="row" style="justify-content:center">${kwsOf(u)}</div><span class="pc">${s}% 비슷해요 · 체험용 점수</span></div>
    <div class="card"><span>${u.work?'인상 깊었던 작품 · '+u.work:'남긴 마음'}</span><b style="font-weight:500;line-height:1.5">${u.text}</b></div>
    <div class="row"><button class="btn g" style="flex:1" data-a="like">${liked?'♥ 공감했어요':'♡ 공감'}</button><button class="btn" style="flex:2" data-a="ask" ${sent?'disabled':''}>${sent?'신청을 보냈어요':'대화 신청'}</button></div>
    <div class="row"><button class="btn g" style="flex:1" data-a="room1" data-v="${u.id}">바로 대화하기 · 체험용 캐릭터</button></div>
    <p class="s">상대가 수락하기 전에는 대화가 열리지 않고, 개인정보는 보이지 않아요.</p>`);
  }else if(V==='mstart'){
    root.innerHTML=mstartHTML(m);
  }else if(V==='reqs'&&SRV()){
    if(!RQ){loadReq().then(()=>{if(V==='reqs')draw()});root.innerHTML=shell('대화','<h2>불러오는 중</h2><div class="pulse"></div>',true,'chat');return}
    const card=(r,u,extra)=>`<div class="card"><div class="row" style="align-items:center">${CV(u,"lite","52px")}<div style="flex:1"><b>${u.name}</b>${Object.keys(u.w).length?`<br><span>${sim(m,u)}% 비슷해요</span>`:''}</div></div>${u.text?`<span>${u.text}</span>`:''}${r.message?`<span>"${esc(r.message)}"</span>`:''}${extra}</div>`;
    const mtv=RQ.mt.filter(r=>!hidK('m:'+r.match_id));
    const acc=mtv.map(r=>{const u=toR(r);return accCard('m:'+r.match_id,u,r.last_body?esc(r.last_body.slice(0,30)):'대화 열기','mroom',r.match_id,getUn()[r.match_id]?`<span class="tag" style="background:var(--badge);color:var(--on-badge);margin-left:6px">${getUn()[r.match_id]}</span>`:'')}).join('')||'<p class="s">수락된 대화가 아직 없어요</p>';
    const inc=RQ.inc.map(r=>card(r,toR(r),`<div class="row"><button class="chip" data-a="srvdeny" data-v="${r.request_id}">거절</button><button class="chip on" data-a="srvacc" data-v="${r.request_id}">수락</button></div>`)).join('')||'<p class="s">받은 신청이 없어요</p>';
    const snt=RQ.rq.filter(r=>r.direction==='out'&&r.status==='pending').map(r=>card(r,toR(r),`<span>답을 기다리는 중</span><div class="row"><button class="chip" data-a="srvcancel" data-v="${r.request_id}">신청 취소</button></div>`)).join('')||'<p class="s">보낸 신청이 없어요</p>';
    const dm=demoReq(),dAcc=dm.ok.map(id=>{const u=U(id);return accCard('d:'+id,u,'대화 열기 · 체험용 캐릭터','room1',id)}).join('');
    const dSnt=dm.wt.map(id=>{const u=U(id);return`<div class="card"><b>${u.name}</b><span>답을 기다리는 중 (체험용 자동 응답)</span></div>`}).join('');
    const accAll=(mtv.length?acc:'')+dAcc||acc,sntAll=(RQ.rq.some(r=>r.direction==='out'&&r.status==='pending')?snt:'')+dSnt||snt;
    root.innerHTML=shell('대화',`${editBar([...mtv.map(r=>'m:'+r.match_id),...dm.ok.map(id=>'d:'+id)])}<div class="sec">대화</div>${accAll}<div class="sec">받은 신청</div>${inc}<div class="sec">보낸 신청</div>${sntAll}<p class="s" id="lmsg">${ctx.msg||''}</p>`,true,'chat');
    if(dm.wt.length)timers.push(setTimeout(()=>{if(V==='reqs')draw()},3600));
  }else if(V==='reqs'){
    const inc=INCOMING.map(U).map(u=>{const x=st.inc[u.id];return`<div class="card"><div class="row" style="align-items:center">${CV(u,"lite","52px")}<div style="flex:1"><b>${u.name}</b><br><span>${sim(m,u)}% 비슷해요</span></div></div>
      <span>${u.text}</span>${x?`<span>${x==='ok'?'수락했어요':'거절했어요'}</span>`:`<div class="row"><button class="chip" data-a="deny" data-v="${u.id}">거절</button><button class="chip on" data-a="accept" data-v="${u.id}">수락</button></div>`}</div>`}).join('');
    const snt=Object.entries(st.sent).filter(([id,x])=>x!=='ok').map(([id,x])=>{const u=U(id);return`<div class="card"><b>${u.name}</b><span>답을 기다리는 중 (체험용 자동 응답)</span></div>`}).join('')||'<p class="s">보낸 신청이 없어요</p>';
    const okIds=[...new Set([...Object.entries(st.sent).filter(([,x])=>x==='ok').map(([id])=>id),...Object.entries(st.inc).filter(([,x])=>x==='ok').map(([id])=>id)])];
    const okV=okIds.filter(id=>!hidK('d:'+id)),acc=okV.map(id=>{const u=U(id);return accCard('d:'+id,u,'대화 열기','room1',id)}).join('')||'<p class="s">수락된 대화가 아직 없어요</p>';
    root.innerHTML=shell('대화',`${editBar(okV.map(id=>'d:'+id))}<div class="sec">수락된 대화</div>${acc}<div class="sec">받은 신청</div>${inc}<div class="sec">보낸 신청</div>${snt}`,false,'chat');
  }else if(V==='my'){
    const p=pr(),recs=myRecs().slice().reverse().slice(0,20);
    const rl=recs.map(r=>`<div class="rec">${CV(recObj(r),'lite','52px')}<div class="t"><b>${r.name||'이름 없는 감정'}</b>${r.work?` · ${r.work}`:''}<br>${r.text?r.text:Object.keys((r.vec&&r.vec.emotions)||{}).filter(k=>r.vec.emotions[k]>0).join(' · ')}<span>${new Date(r.at).toLocaleDateString('ko-KR')}</span></div></div>`).join('')||'<p class="s">아직 기록이 없어요</p>';
    root.innerHTML=shell('MY',`<div class="me">${CV(m,"full","min(40vw,170px)")}<b>${PROF&&PROF.nickname?PROF.nickname:m.name}</b><span class="tag">${Object.keys(m.w).filter(k=>m.w[k]>0).join(' · ')}</span></div>
    <div class="row" style="justify-content:center"><button class="chip" data-a="nickedit">닉네임 바꾸기</button><button class="chip" data-a="newchar">감정 새로 만들기</button></div>
    <div class="sec">내 감상 기록</div>${rl}<p class="s">공간별 방문 기록으로 묶이는 건 서버 연결 단계에서 들어가요.</p>
    ${SRV()?ntHTML():''}
    <div class="sec">공개 · 개인정보 설정</div>
    <div class="sw"><div><b>내 위치 공유</b><small>켜면 LIVE에서 내 구역 이름이 보여요</small></div>${tgl(p.share,'myt','share')}</div>
    <div class="sw"><div><b>감상 카드 공개</b><small>꺼도 캐릭터는 보이고 감상 글만 가려져요</small></div>${tgl(p.pub,'myt','pub')}</div>
    <div class="sw"><div><b>대화 신청 받기</b></div>${tgl(p.accept,'myt','accept')}</div>
    <div class="sw"><div><b>실제 만남 가능</b></div>${tgl(p.meet,'myt','meet')}</div>
    <p class="s" id="lmsg">${ctx.msg||''}</p>
    <div class="sec">계정</div>
    <div class="row"><span class="tag">로그인됨${USER&&USER.email?' · '+USER.email:''}</span><button class="chip" data-a="logout">로그아웃</button></div>`,true,'my');
  }else if(V==='room'&&ctx.mid){
    root.innerHTML=shell(ctx.other.name,`<div class="mem">${CV(ctx.other,"lite","56px")}${CV(m,"lite","56px")}</div>
    <div class="msgs" id="ms">${msgsHTML()}</div>
    <div class="row"><input type="text" id="ci" placeholder="메시지" maxlength="1000" autocomplete="off" style="flex:1"><button class="chip on" data-a="send">보내기</button></div>
    <p class="s" id="lmsg">${ctx.msg||''}</p>
    <button class="chip" data-a="hide" data-v="m:${ctx.mid}" style="align-self:center">대화방 나가기</button>`,true);
    const ms=$('ms');if(ms)ms.scrollTop=ms.scrollHeight;
  }else if(V==='room'){
    const mem=ctx.mem.map(U);
    root.innerHTML=shell(ctx.mem.length>1?'그룹 대화':mem[0].name,`<div class="mem">${mem.map(u=>CV(u,"lite","56px")).join('')}${CV(m,"lite","56px")}</div>
    <div class="demo" style="margin:0">체험용 대화 · 자동 답장이에요</div>
    <div class="msgs" id="ms">${ctx.msgs.map(g=>`<div class="mg ${g.me?'mine':''}">${g.me?'':`<small>${g.n}</small>`}${g.t}</div>`).join('')}</div>
    <div class="row"><input type="text" id="ci" placeholder="메시지" style="flex:1"><button class="chip on" data-a="send">보내기</button></div>
    <button class="btn g" data-a="meet">만나기로 해요</button>
    <button class="chip" data-a="hide" data-v="${ctx.mem.map(i=>'d:'+i).join(',')}" style="align-self:center">대화방 나가기</button>`);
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
  if(ctx.vpop&&!e.target.closest('.vpop,[data-a="venue"]')){ctx.vpop=false;draw()}
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,m=me();
  if(a==='sendlink'){const em=$('em').value.trim();if(!em)return;sendCode(em);return}
  if(a==='resend'){if(ctx.otp)sendCode(ctx.otp,true);return}
  if(a==='chmail'){ctx.otp=null;ctx.msg='';draw();return}
  if(a==='verify'){doVerify();return}
  if(a==='nickok'){const n=$('nk').value.trim();if(!n)return;const fm=ctx.fromMy;sb.from('profiles').upsert({id:USER.id,nickname:n}).then(({error})=>{if(error){$('lmsg').textContent='저장하지 못했어요: '+error.message;return}PROF={nickname:n};localStorage.removeItem('em_open_match');stack=[];ctx={};V=fm?'my':'live';draw();toLive()});return}
  if(a==='logout'){sb.auth.signOut().then(()=>{USER=null;PROF=null;RQ=null;RU={};LK=null;KNOWN=null;localStorage.removeItem('em_open_match');root.classList.remove('show')});return}
  if(a==='back')back();else if(a==='close'){root.classList.remove('show')}
  else if(a==='tab'&&v==='auto'){clr();stack=[];ctx={mode:Math.random()<.5?'solo':'group',round:0,ms:'seek'};V='mstart';draw();timers.push(setTimeout(()=>{if(V==='mstart'){ctx.ms='res';draw()}},1900))}
  else if(a==='tab'){const to=v==='live'?'live':v==='chat'?'reqs':'my';if(to==='live'&&(V==='live'||V==='disc'))return;if(to===V)return;clr();stack=[];ctx={};V=to;draw();toLive()}
  else if(a==='seg'){if(v===V)return;clr();stack=[];V=v;if(v==='disc')DL=null;draw();toLive()}
  else if(a==='nickedit')go('nick',{fromMy:1});
  else if(a==='newchar'){root.classList.remove('show');const ag=document.getElementById('again');if(ag)ag.click()}
  else if(a==='myt'){const on=!pr()[v],map={share:'share_location',accept:'accepting_requests',meet:'open_to_meet'};
    setPres({local:{[v]:on},db:map[v]&&pr().joined?{[map[v]]:on}:null}).then(async()=>{
      if(v==='pub'&&pr().joined&&pr().cid&&sb&&USER){const {error}=await sb.from('cards').update({is_public:on}).eq('id',pr().cid);if(error)throw error}
      LV=null;ctx.msg='';draw()}).catch(er=>{ctx.msg='바꾸지 못했어요: '+(er.message||er);draw()})}
  else if(a==='nt'){const ns=nset(),on=!ns[v];
    if(v==='pop'&&on){
      if(!('Notification' in window)){ctx.msg='이 브라우저는 기기 알림을 지원하지 않아요';draw();return}
      Notification.requestPermission().then(pm=>{if(pm==='granted'){ns.pop=true;nsave(ns);ctx.msg=''}else ctx.msg='브라우저에서 알림을 허용하지 않았어요';draw()});return}
    ns[v]=on;nsave(ns);ctx.msg='';draw()}
  else if(a==='jz'){ctx.jz=ctx.jz===+v?null:+v;draw()}
  else if(a==='jt'){ctx.jp[v]=!ctx.jp[v];draw()}
  else if(a==='join'){b.disabled=true;ctx.msg='';doJoin().then(()=>{LV=null;draw()}).catch(er=>{ctx.msg='참여하지 못했어요: '+(er.message||er);draw()})}
  else if(a==='zone'){softNext=true;setPres({local:{zone:+v},db:{zone_id:+v}}).then(()=>{LVold=LV;LV=null;draw()}).catch(er=>{ctx.msg=String(er.message||er);draw()})}
  else if(a==='share'){const on=!pr().share;setPres({local:{share:on},db:{share_location:on}}).then(()=>{LVold=LV;LV=null;draw()}).catch(er=>{ctx.msg=String(er.message||er);draw()})}
  else if(a==='leave'){(async()=>{try{if(sb&&USER&&EXH)await sb.rpc('presence_leave_v',{p_venue:EXH.id})}catch(e){}stopBeat();blog('leave');st.pr=Object.assign(pr(),{joined:false});save();LV=null;ctx={};draw()})()}
  else if(a==='gaze'){gzToggle()}
  else if(a==='gazeon'){gzEnable(true)}
  else if(a==='venue'){ctx.vpop=!ctx.vpop;draw()}
  else if(a==='orb'){ctx.sel=v;const sbx=$('sheetbox');if(sbx){sbx.innerHTML=sheetHTML(m);mountAll(root)}}
  else if(a==='orbno'){ctx.sel=null;const sbx=$('sheetbox');if(sbx)sbx.innerHTML=''}
  else if(a==='dbg')go('dbg',{});
  else if(a==='dbgbeat'){beat('manual').then(()=>draw())}
  else if(a==='dbgclr'){localStorage.removeItem(BL_KEY);draw()}
  else if(a==='dbgsrv'){(async()=>{try{const {data,error}=await sb.from('presence').select('last_seen,left_at,share_location,zone_id').eq('user_id',USER.id).eq('venue_id',EXH.id).maybeSingle();ctx.srv=error?error.message:data?`last_seen ${hms(data.last_seen)} · left_at ${data.left_at?hms(data.left_at):'없음'} · 공유 ${data.share_location?'켬':'끔'}`:'기록 없음'}catch(e){ctx.srv='확인할 수 없어요'}draw()})()}
  else if(a==='grproom')openRoom(ctx.grp.map(g=>g[0].id));
  else if(a==='user')go('user',{id:v});
  else if(a==='like'&&U(ctx.id)&&U(ctx.id).real){const u=U(ctx.id);toggleLike(u).then(()=>draw()).catch(er=>{ctx.msg='공감하지 못했어요: '+(er.message||er);draw()})}
  else if(a==='like'){const i=st.liked.indexOf(ctx.id);i<0?st.liked.push(ctx.id):st.liked.splice(i,1);save();draw()}
  else if(a==='ask'&&U(ctx.id)&&U(ctx.id).real){b.disabled=true;ctx.msg='';sendReq(U(ctx.id)).then(()=>draw()).catch(er=>{ctx.msg=er.message||String(er);draw()})}
  else if(a==='srvacc'){b.disabled=true;sb.rpc('respond_request',{p_request:v,p_accept:true}).then(async({data,error})=>{if(error)throw error;await loadReq();if(data)openSrvRoom(data);else draw()}).catch(er=>{ctx.msg=er.message||String(er);draw()})}
  else if(a==='srvdeny'){b.disabled=true;sb.rpc('respond_request',{p_request:v,p_accept:false}).then(async({error})=>{if(error)throw error;await loadReq();draw()}).catch(er=>{ctx.msg=er.message||String(er);draw()})}
  else if(a==='srvcancel'){b.disabled=true;sb.rpc('cancel_request',{p_request:v}).then(async({error})=>{if(error)throw error;await loadReq();draw()}).catch(er=>{ctx.msg=er.message||String(er);draw()})}
  else if(a==='mroom')openSrvRoom(v);
  else if(a==='tedit'){ctx.edit=!ctx.edit;draw()}
  else if(a==='mmode'){ctx.mode=v;ctx.round=0;ctx.ms='seek';draw();timers.push(setTimeout(()=>{if(V==='mstart'){ctx.ms='res';draw()}},1900))}
  else if(a==='msel'){ctx.sel=ctx.sel||{};ctx.sel[v]=!ctx.sel[v];draw()}
  else if(a==='mredo'){ctx.sel={};ctx.round=(ctx.round||0)+1;ctx.mode=Math.random()<.5?'solo':'group';ctx.ms='seek';draw();timers.push(setTimeout(()=>{if(V==='mstart'){ctx.ms='res';draw()}},1200))}
  else if(a==='mgroup'){const ids=v.split(',');ids.forEach(i=>{if(st.hid)delete st.hid['d:'+i]});save();openRoom(ids)}
  else if(a==='mask'){const u=U(v);if(!u||st.sent[v])return;if(u.real){b.disabled=true;sendReq(u).then(()=>draw()).catch(er=>{ctx.msg=er.message||String(er);draw()})}else{if(st.hid)delete st.hid['d:'+v];st.sent[v]='wait';st.sentAt=st.sentAt||{};st.sentAt[v]=Date.now();save();draw();timers.push(setTimeout(()=>{st.sent[v]='ok';save();if(V==='mstart'||V==='reqs')draw()},3500))}}
  else if(a==='hide'||a==='hideall'){v.split(',').forEach(hideRoom);const wasRoom=V==='room';if(wasRoom){clr();stack=[];ctx={};V='reqs'}draw()}
  else if(a==='ask'){if(st.hid)delete st.hid['d:'+ctx.id];st.sent[ctx.id]='wait';st.sentAt=st.sentAt||{};st.sentAt[ctx.id]=Date.now();save();draw();const id=ctx.id;timers.push(setTimeout(()=>{st.sent[id]='ok';save();if(V==='user'||V==='reqs')draw()},3500))}
  else if(a==='accept'){if(st.hid)delete st.hid['d:'+v];st.inc[v]='ok';save();openRoom([v])}
  else if(a==='deny'){st.inc[v]='no';save();draw()}
  else if(a==='room1'){if(st.hid)delete st.hid['d:'+v];save();openRoom([v])}
  else if(a==='send'&&ctx.mid){const i=$('ci'),t=i.value.trim();if(!t||ctx.sending)return;ctx.sending=1;
    sb.rpc('send_message',{p_match:ctx.mid,p_body:t}).then(({error})=>{ctx.sending=0;if(error)throw error;i.value='';ctx.msg='';return loadMsgs()}).catch(er=>{ctx.sending=0;ctx.msg=er.message||String(er);const l=$('lmsg');if(l)l.textContent=ctx.msg})}
  else if(a==='send'){const i=$('ci'),t=i.value.trim();if(!t)return;ctx.msgs.push({me:1,t});const mem=ctx.mem.map(U),u=mem[ctx.msgs.length%mem.length];draw();
    timers.push(setTimeout(()=>{if(V==='room'){ctx.msgs.push({n:u.name,t:reply(u,t)});draw()}},1200))}
  else if(a==='meet')go('meet',{mem:ctx.mem});
  else if(a==='pl'){ctx.pl=v;draw()}else if(a==='tm'){ctx.tm=v;draw()}
  else if(a==='meetok'){ctx.done=true;draw()}
});
export function openMatch(o){if(sb)enter(o);else{stack=[];V=(o&&o.start)?'mstart':'live';ctx={};root.classList.add('show');draw()}}
window.openMatch=openMatch;
