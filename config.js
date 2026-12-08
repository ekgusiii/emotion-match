// Supabase 연결 정보. 두 값 모두 공개되어도 안전한 값이다 (보안은 DB 권한 규칙이 맡는다).
// secret / service_role 키는 절대 여기에 넣지 않는다.
window.SB_CFG={url:'https://xneslpcsgmsxzxppnric.supabase.co',key:'sb_publishable_-Oh18Z94q-AruPd7C0CEHg_Z1gwtoTA'};
try{window.sb=window.createSb(window.SB_CFG.url,window.SB_CFG.key,{auth:{persistSession:true,detectSessionInUrl:true}})}catch(e){window.sb=null;console.error('supabase init',e)}
