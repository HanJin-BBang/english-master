/* 회화 마스터 엔진 (영어·일본어 공용). 내용은 course-*.js 의 COURSE_CONFIG 에서 가져와요.
   하루 10분: ① 복습(간격 반복) ② 새 대화(듣기 → 따라 말하기 → 내 역할 말하기) ③ 내 문장 만들기 */
(()=>{
/* 일본어 읽기(가나) → 한글 발음 표기. 장음은 '-', 촉음(っ)은 ㅅ받침, ん은 뒤 소리에 따라 ㄴ·ㅇ·ㅁ 받침 */
(function(root){
const CH={'':11,k:15,g:0,s:9,z:12,t:16,d:3,n:2,h:18,b:7,p:17,m:6,y:11,r:5,w:11,c:14,j:12,f:18,v:7};
const V={a:0,i:20,u:13,e:5,o:8,U:18,ya:2,yu:17,yo:12,wa:9,wi:16,we:15,wo:14};
/* 가나 → [자음, 모음] */
const M={};
const rows={'':'あいうえお',k:'かきくけこ',g:'がぎぐげご',s:'さしすせそ',z:'ざじずぜぞ',t:'たちつてと',d:'だぢづでど',n:'なにぬねの',h:'はひふへほ',b:'ばびぶべぼ',p:'ぱぴぷぺぽ',m:'まみむめも',r:'らりるれろ'};
for(const[c,s]of Object.entries(rows))[...s].forEach((k,i)=>M[k]=[c,'aiueo'[i]]);
Object.assign(M,{'す':['s','U'],'ず':['z','U'],'つ':['c','U'],'づ':['z','U'],'ち':['c','i'],'ぢ':['j','i'],'じ':['j','i'],
  'や':['','ya'],'ゆ':['','yu'],'よ':['','yo'],'わ':['','wa'],'を':['','o'],'ゔ':['v','u'],
  'ぁ':['','a'],'ぃ':['','i'],'ぅ':['','u'],'ぇ':['','e'],'ぉ':['','o']});
const SMY={'ゃ':'ya','ゅ':'yu','ょ':'yo'},SMV={'ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o'};
const syl=(c,v,j=0)=>String.fromCharCode(0xAC00+(CH[c]*21+V[v])*28+j);
const vowelOf=v=>v[v.length-1]==='U'?'u':v[v.length-1];
function conv(src){
  if(!src)return '';
  let s=String(src).replace(/[\u30A1-\u30F6]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-0x60));
  const out=[];/* 조각: {t:'syl',c,v,j} | {t:'raw',s} */
  const chars=[...s];
  for(let i=0;i<chars.length;i++){
    const ch=chars[i],nx=chars[i+1];
    if(ch==='ん'){out.push({t:'n'});continue}
    if(ch==='っ'){out.push({t:'q'});continue}
    if(ch==='ー'){out.push({t:'long'});continue}
    let m=M[ch];
    if(!m){out.push({t:'raw',s:({'。':'.','、':',','？':'?','！':'!','　':' ','「':'"','」':'"','〜':'~','・':' '})[ch]??ch});continue}
    let[c,v]=m;
    if(nx&&SMY[nx]&&v==='i'&&c!==''){const y=SMY[nx];i++;
      if(c==='c'||c==='j')v=y.slice(1);else if(c==='s')v=y; else v=y}
    else if(nx&&SMV[nx]&&!SMY[nx]){const sv=SMV[nx];
      if(ch==='う'){i++;v={i:'wi',e:'we',o:'wo',a:'wa'}[sv]||v}
      else if(ch==='て'||ch==='で'){i++;v=sv==='u'?'u':sv}
      else if(ch==='と'||ch==='ど'){i++;v=sv}
      else if(ch==='ふ'){i++;v={a:'wa',i:'wi',e:'we',o:'wo'}[sv]||v}
      else if(ch==='ち'||ch==='じ'||ch==='し'){i++;v=sv==='e'?(c==='s'?'ye':'e'):sv}
      else if(ch==='い'&&sv==='e'){i++;v='ye'}
      else if(ch==='く'||ch==='ぐ'){i++;v={a:'wa',i:'wi',e:'we',o:'wo'}[sv]||v}
      else if(ch==='ゔ'){i++;v=sv}
    }
    if(v==='ye'){v='e';c=c==='s'?'s':c;out.push({t:'syl',c,v:'e',ye:true,k:ch});continue}
    out.push({t:'syl',c,v,k:ch});
  }
  /* 장음: 같은 모음 반복, お+う, う+う, え+い → '-' */
  for(let i=1;i<out.length;i++){const a=out[i-1],b=out[i];if(a.t!=='syl'||b.t!=='syl'||b.c!=='')continue;
    const av=vowelOf(a.v),bk=b.k;
    if((bk==='う'&&(av==='o'||av==='u'))||(bk==='い'&&((av==='e'&&!/[えてで]/.test(a.k))||av==='i'))||(bk==='あ'&&av==='a')||(bk==='え'&&av==='e')||(bk==='お'&&av==='o'))b.t='long'}
  /* 조사 は·へ: 덩어리 끝이면 와·에 */
  const isEnd=k=>{const n=out[k+1];return !n||(n.t==='raw'&&/[\s.,?!"~]/.test(n.s))};
  out.forEach((o,k)=>{if(o.t!=='syl'||!isEnd(k))return;const p=out[k-1];if(!p||p.t==='raw')return;
    if(o.k==='は'){o.c='';o.v='wa'}else if(o.k==='へ'){o.c='';o.v='e'}});
  /* 글자로 만들기 */
  let res='';const nextCons=k=>{for(let q=k+1;q<out.length;q++){const o=out[q];if(o.t==='syl')return o.c;if(o.t==='raw')return null;if(o.t==='n'||o.t==='q')return 'n'}return null};
  for(let k=0;k<out.length;k++){const o=out[k];
    if(o.t==='syl'){res+=o.ye?(o.c==='s'?'셰':o.c==='j'?'제':o.c==='c'?'체':'예'):syl(o.c,o.v)}
    else if(o.t==='long')res+='-';
    else if(o.t==='raw')res+=o.s;
    else{const last=res.charCodeAt(res.length-1),isSyl=last>=0xAC00&&last<=0xD7A3&&(last-0xAC00)%28===0;
      let j;if(o.t==='q'){j=19;const nc=nextCons(k);if(nc===null||nc===undefined){continue}}
      else{const nc=nextCons(k);j=(nc==='k'||nc==='g')?21:(nc==='m'||nc==='b'||nc==='p')?16:4}
      if(isSyl)res=res.slice(0,-1)+String.fromCharCode(last+j);
      else if(res.endsWith('-')&&o.t==='n'){const l2=res.charCodeAt(res.length-2);if(l2>=0xAC00&&l2<=0xD7A3&&(l2-0xAC00)%28===0)res=res.slice(0,-2)+String.fromCharCode(l2+j);else res+='응'}
      else res+=o.t==='n'?'응':''}
  }
  return res.replace(/([,.?!])(?=[^\s,.?!"])/g,'$1 ').trim();
}
root.kanaToKo=conv;
})(window);

const C=window.COURSE_CONFIG,KEY='talk-'+C.lang,$=id=>document.getElementById(id);
const GAPS=[1,3,7,14,30,60],REVIEW_CAP=15;
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*60000)/864e5)};
let S={cards:{},done:{},days:{},rate:1,auto:true,disp:{rd:1,kp:1,tr:1},star:{},fs:1,reps:3};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
S.disp=Object.assign({rd:1,kp:1,tr:1},S.disp||{});S.star=S.star||{};S.fs=S.fs||1;S.reps=S.reps||3;
function applyDisp(){const b=document.body.classList;b.toggle('no-rd',!S.disp.rd);b.toggle('no-kp',!S.disp.kp);b.toggle('no-tr',!S.disp.tr);document.documentElement.style.setProperty('--fz',S.fs)}
applyDisp();
const dispBar=()=>`<div class="disp" id="disp">${[IS_JA&&['rd','읽기(가나)'],['kp','한글 발음'],['tr','뜻']].filter(Boolean).map(([k,l])=>`<button data-k="${k}" aria-pressed="${!!S.disp[k]}">${l}</button>`).join('')}</div>`;
function bindDisp(){document.querySelectorAll('#disp button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;S.disp[k]=S.disp[k]?0:1;save();applyDisp();b.setAttribute('aria-pressed',!!S.disp[k])})}
const starBtn=id=>`<button class="star ${S.star[id]?'on':''}" data-star="${id}" aria-label="별표">${S.star[id]?'★':'☆'}</button>`;
function bindStars(root=document){root.querySelectorAll('[data-star]').forEach(b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.star;if(S.star[id])delete S.star[id];else{S.star[id]=today();addCard(id)}save();b.classList.toggle('on',!!S.star[id]);b.textContent=S.star[id]?'★':'☆'})}
const DIALOGS=C.courses.flatMap(c=>c.dialogs.map(d=>Object.assign(d,{course:c.id})));
const lineOf=id=>{const[di,li]=id.split('#');const d=DIALOGS.find(x=>x.id===di);return d&&d.lines[+li]};
const rdHTML=l=>(l&&l[3]&&l[3].replace(/\s/g,'')!==l[1].replace(/\s/g,'')?`<p class="rd">${esc(l[3])}</p>`:'')+kpHTML(l);
/* 한글 발음 (v25): 일본어는 읽기(가나)에서 자동으로, 영어는 pron-en.js 표에서 */
const IS_JA=C.lang.startsWith('ja');
function kpOf(text,rd){if(IS_JA){const src=rd||text;if(!src||/[\u4E00-\u9FFF]/.test(src))return '';return window.kanaToKo(src)}return (window.EN_PRON||{})[text]||''}
const kpHTML=l=>{if(!l)return '';const k=kpOf(l[1],l[3]);return k?`<p class="kp">${esc(k)}</p>`:''};
const kpText=(text,rd)=>kpOf(text,rd);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ── 소리 ── */
let voice=null;
function pickVoice(){const vs=speechSynthesis.getVoices().filter(v=>v.lang.replace('_','-').startsWith(C.lang.slice(0,2)));voice=vs.find(v=>v.lang.replace('_','-')===C.lang&&/Google|Samsung|Natural/i.test(v.name))||vs.find(v=>v.lang.replace('_','-')===C.lang)||vs[0]||null}
if('speechSynthesis' in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function say(text,{lang=C.lang,rate=S.rate,pitch=1}={}){return new Promise(res=>{
  if(!('speechSynthesis' in window))return res();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=rate;u.pitch=pitch;
  if(lang===C.lang&&voice)u.voice=voice;let done=false;const fin=()=>{if(!done){done=true;res()}};u.onend=fin;u.onerror=fin;
  setTimeout(fin,1500+text.length*140/rate);speechSynthesis.speak(u)})}
const hush=()=>{try{speechSynthesis.cancel()}catch(e){}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ── 말하기 확인 (마이크) ── */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const EXP={"i'm":'i am',"it's":'it is',"here's":'here is',"that's":'that is',"what's":'what is',"i'll":'i will',"i'd":'i would',"don't":'do not',"isn't":'is not',"can't":'cannot',"let's":'let us',"you're":'you are',"we're":'we are',"there's":'there is'};
function norm(s){
  if(C.lang.startsWith('ja'))return s.replace(/[、。！？!?,.\s「」]/g,'');
  return s.toLowerCase().replace(/[’`]/g,"'").split(/\s+/).map(w=>w.replace(/[^a-z0-9']/g,'')).filter(Boolean).map(w=>EXP[w]||w).join(' ').replace(/'/g,'');
}
function score(heard,target){
  if(Array.isArray(target))return Math.max(...target.filter(Boolean).map(t=>score(heard,t)));
  const a=norm(heard),b=norm(target);if(!a||!b)return 0;
  if(C.lang.startsWith('ja')){let m=0;const used=a.split('');for(const ch of b){const k=used.indexOf(ch);if(k>=0){m++;used.splice(k,1)}}return m/b.length}
  const hw=a.split(' '),tw=b.split(' ');let m=0;tw.forEach(w=>{const k=hw.indexOf(w);if(k>=0){m++;hw.splice(k,1)}});return m/tw.length;
}
function listen(target,out){return new Promise(res=>{
  if(!SR){res(null);return}
  const r=new SR();r.lang=C.lang;r.interimResults=true;r.maxAlternatives=3;let best='',bs=0,fin=false;
  out.innerHTML='<span class="rec">● 듣고 있어요… 말해 보세요</span>';
  r.onresult=e=>{for(const res_ of e.results)for(const alt of res_){const s=score(alt.transcript,target);if(s>=bs){bs=s;best=alt.transcript}}out.innerHTML=`<span class="rec">● ${esc(best)}</span>`};
  const end=()=>{if(fin)return;fin=true;res({text:best,score:bs})};
  r.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){out.textContent='마이크 권한이 없어서 확인할 수 없어요. 소리 내서 말한 뒤 정답을 보세요.'}end()};r.onend=end;
  try{r.start()}catch(e){end()}setTimeout(()=>{try{r.stop()}catch(e){}},8000);
})}
function micResult(res,out){
  if(!res){return}
  if(!res.text){out.innerHTML='<span class="muted">잘 안 들렸어요. 다시 해 보거나 정답을 보세요.</span>';return}
  const ok=res.score>=.75,near=res.score>=.45;
  out.innerHTML=`<span class="${ok?'good':near?'near':'muted'}">${ok?'통했어요! ✓':near?'거의 통했어요':'조금 달라요'}</span> <span class="heard">들린 말: ${esc(res.text)}</span>`;
  return ok;
}

/* ── 간격 반복 ── */
function addCard(id){if(!S.cards[id])S.cards[id]={box:0,due:today()+1}}
function dueCards(){const t=today();return Object.entries(S.cards).filter(([id,c])=>c.due<=t&&lineOf(id)).sort((a,b)=>a[1].due-b[1].due||a[1].box-b[1].box).slice(0,REVIEW_CAP).map(([id])=>id)}
function grade(id,ok){const c=S.cards[id];if(ok){c.box=Math.min(GAPS.length-1,c.box+1);c.due=today()+GAPS[c.box-1>=0?c.box-1:0]}else{c.box=0;c.due=today()+1}save()}
const focusCourse=()=>C.courses.find(c=>c.id===S.focus&&c.dialogs.length)||C.courses.find(c=>c.dialogs.length);
const nextDialog=()=>{const f=focusCourse();return(f&&f.dialogs.find(d=>!S.done[d.id]))||DIALOGS.find(d=>!S.done[d.id])};
function logIt(k,n=1){const t=today();S.log=S.log||{};const d=S.log[t]=S.log[t]||{said:0,newd:0,ear:0};d[k]=(d[k]||0)+n;save()}
function streak(){let n=0,t=today();if(!S.days[t])t--;while(S.days[t]){n++;t--}return n}

/* ── 홈 ── */
function home(){
  hush();stopListenOnly();const due=dueCards().length,nd=nextDialog(),st=streak(),todayDone=!!S.days[today()];
  $('app').innerHTML=`
  <section class="hero">
    <div class="streak"><b>${st}</b><span>일 연속</span></div>
    <h2>${todayDone?'오늘 할 일 끝! 더 해도 좋아요':'오늘의 10분'}</h2>
    <ul class="plan">
      <li><i>1</i>복습 <b>${due}개</b>${due?'':' <span class="muted">(오늘은 없어요)</span>'}</li>
      <li><i>2</i>새 대화 <b>${nd?esc(nd.title):'모두 끝!'}</b>${nd?` <span class="muted">· ${esc(C.courses.find(c=>c.id===nd.course).title)}</span>`:''}</li>
      <li><i>3</i>내 문장 만들기</li>
    </ul>
    <button class="big primary" id="go">${todayDone?'한 번 더 하기':'시작하기'}</button>
    <button class="big ghost" id="ear">🎧 출퇴근 듣기 <span class="muted">· 오늘 대화+복습을 귀로만</span></button>
    ${Object.keys(S.star).filter(lineOf).length?`<button class="big ghost" id="stars">⭐ 별표 문장 <b>${Object.keys(S.star).filter(lineOf).length}</b>개 <span class="muted">· 모아서 따라 하기</span></button>`:''}
  </section>
  ${weekCard()}
  <div class="courses">${C.courses.map(c=>{const n=c.dialogs.filter(d=>S.done[d.id]).length;return `
  <section class="course ${focusCourse()===c?'focus':''}"><div class="chead"><h3>${c.title}</h3><span class="muted">${c.soon?'준비 중':n+' / '+c.dialogs.length}</span>${c.soon||focusCourse()===c?'':`<button class="pick" data-c="${c.id}">이 코스로</button>`}${focusCourse()===c?'<span class="badge">지금 코스</span>':''}</div><p class="muted">${c.desc}</p>
    ${c.soon?'':`<div class="dlist">${c.dialogs.map((d,i)=>`<button class="dl ${S.done[d.id]?'ok':''}" data-d="${d.id}"><span class="num">${S.done[d.id]?'✓':i+1}</span>${esc(d.title)}</button>`).join('')}</div>`}</section>`}).join('')}</div>
  ${(C.links||[]).map(l=>`<a class="linkcard" href="${l.href}"><b>${esc(l.label)}</b><span class="muted">${esc(l.desc||'')}</span></a>`).join('')}
  <section class="tools">
    <div class="row"><span>말하는 속도</span><div class="seg" id="rate">${[[.75,'느리게'],[.9,'조금 느리게'],[1,'보통']].map(([v,l])=>`<button data-r="${v}" aria-pressed="${S.rate==v}">${l}</button>`).join('')}</div></div>
    <div class="row"><span>글자 크기</span><div class="seg" id="fs">${[[1,'보통'],[1.15,'크게'],[1.3,'아주 크게']].map(([v,l])=>`<button data-f="${v}" aria-pressed="${S.fs==v}">${l}</button>`).join('')}</div></div>
    <div class="row"><span>따라 하기 반복</span><div class="seg" id="reps">${[2,3,5].map(v=>`<button data-n="${v}" aria-pressed="${S.reps==v}">${v}번</button>`).join('')}</div></div>
    <div class="row"><span>보이기</span>${dispBar()}</div>
    <p class="muted small">한글 발음은 처음 귀에 익히기 위한 보조예요. ${IS_JA?'장음은 \'-\'(예: 캉코-), 작은 っ는 받침 ㅅ(킷테), ん은 뒤 소리에 따라 ㄴ·ㅇ·ㅁ 받침으로 적었어요. ':'r·l, f·p, th, v·b처럼 한글로 다 못 적는 소리가 있어요. '}익숙해지면 꺼 두고 원음만 들어 보세요.</p>
    <div class="row"><button id="share2">📱 다른 기기에 설치 (QR)</button></div>
    <div class="row"><button id="backup">진도 저장하기</button><button id="restore">진도 불러오기</button><button id="install">홈 화면에 설치</button></div>
    <p class="muted" id="toolMsg"></p><input type="file" id="file" accept="application/json" hidden>
    <p class="muted small">${SR?'말하기 확인: 마이크로 들린 문장이 맞는지 보여줘요 (발음 점수는 아니에요).':'이 브라우저는 마이크 확인을 지원하지 않아요. 소리 내서 말한 뒤 정답을 들어 보세요.'} · 앱 버전 ${window.APP_V||''}</p>
  </section>`;
  $('go').onclick=()=>startSession();
  if($('stars'))$('stars').onclick=()=>starList();
  document.querySelectorAll('#fs button').forEach(b=>b.onclick=()=>{S.fs=+b.dataset.f;save();applyDisp();home()});
  document.querySelectorAll('#reps button').forEach(b=>b.onclick=()=>{S.reps=+b.dataset.n;save();home()});
  bindDisp();
  $('ear').onclick=()=>listenOnly();
  document.querySelectorAll('.pick').forEach(b=>b.onclick=()=>{S.focus=b.dataset.c;save();home()});
  document.querySelectorAll('.dl').forEach(b=>b.onclick=()=>startSession(b.dataset.d));
  document.querySelectorAll('#rate button').forEach(b=>b.onclick=()=>{S.rate=+b.dataset.r;save();home();say(C.lang.startsWith('ja')?'こんにちは':'Hello!')});
  $('backup').onclick=()=>{const blob=new Blob([JSON.stringify(S)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=KEY+'-progress.json';a.click();$('toolMsg').textContent='진도 파일을 내려받았어요.'};
  $('share2').onclick=openShare;
  $('restore').onclick=()=>$('file').click();
  $('file').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(typeof d.cards!=='object'||typeof d.done!=='object')throw 0;S=Object.assign({cards:{},done:{},days:{},rate:1},d);save();home();$('toolMsg').textContent='진도를 불러왔어요.'}catch(_){$('toolMsg').textContent='올바른 진도 파일이 아니에요.'}};
  $('install').onclick=async()=>{if(window.deferredPrompt){window.deferredPrompt.prompt();await window.deferredPrompt.userChoice;window.deferredPrompt=null;return}
    $('toolMsg').textContent=/SamsungBrowser/i.test(navigator.userAgent)?'삼성 인터넷: 메뉴(☰) → 현재 페이지 추가 → 홈 화면':'Chrome: 메뉴(⋮) → 홈 화면에 추가 → 설치'};
}

function weekCard(){
  const t=today(),days=[...Array(7)].map((_,i)=>t-6+i),wd='일월화수목금토',L=S.log||{};
  const cells=days.map(d=>{const x=L[d]||{},on=S.days[d],dt=new Date(d*864e5);return `<div class="wd ${on?'on':''} ${d===t?'tod':''}"><span>${wd[dt.getUTCDay()]}</span><i>${on?'✓':''}</i><b>${x.said?x.said:''}</b></div>`}).join('');
  const all=Object.values(L).reduce((a,x)=>a+(x.said||0),0),wk=days.reduce((a,d)=>a+((L[d]||{}).said||0),0),dn=Object.keys(S.done).length,cn=days.filter(d=>S.days[d]).length;
  return `<section class="week"><div class="chead"><h3>이번 주</h3><span class="muted">${cn}일 했어요</span></div><div class="wrow">${cells}</div>
    <p class="muted small">이번 주 말한 문장 <b>${wk}</b> · 지금까지 <b>${all}</b>문장 · 배운 대화 <b>${dn}</b>개 · 복습 카드 <b>${Object.keys(S.cards).length}</b>장</p></section>`;
}
/* ── 공부 시간 ── */
let ses=null;
function frame(stepIdx,title,body){
  const steps=['복습','새 대화','내 문장'];
  $('app').innerHTML=`<div class="ses"><div class="stop"><button class="x" id="quit" aria-label="그만하기">✕</button>
    <div class="steps">${steps.map((s,i)=>`<span class="${i<stepIdx?'ok':i===stepIdx?'now':''}">${s}</span>`).join('<i>›</i>')}</div>${dispBar()}</div>
    <h2 class="stitle">${title}</h2><div id="body">${body}</div></div>`;
  $('quit').onclick=()=>{hush();stopRec();ses=null;home()};bindDisp();setTimeout(()=>bindStars(),0);
}
function startSession(only){
  const nd=only?DIALOGS.find(d=>d.id===only):nextDialog();
  ses={queue:only?[]:dueCards(),again:[],dlg:nd,only:!!only,reviewed:0};
  if(ses.queue.length)reviewCard();else if(nd)dialogListen();else finish();
}
function reviewCard(){
  if(!ses)return;
  if(!ses.queue.length&&ses.again.length){ses.queue=ses.again;ses.again=[]}
  if(!ses.queue.length){if(ses.dlg)return dialogListen();return finish()}
  const id=ses.queue[0],L0=lineOf(id),[,en,ko]=L0,left=ses.queue.length+ses.again.length;
  frame(0,`복습 <span class="muted">· 남은 ${left}개</span>`,`
    <div class="card"><p class="ko big">${esc(ko)}</p><p class="hint">${C.langName}로 소리 내서 말해 보세요</p>
      <div class="answer" id="ans" hidden><p class="en">${esc(en)}</p>${rdHTML(L0)}${starBtn(id)}</div><div class="mic" id="micOut"></div></div>
    <div class="actions">${SR?'<button class="big mic-btn" id="mic">🎤 말하기</button>':''}<button class="big ${SR?'ghost':'primary'}" id="show">정답 보기</button></div>
    <div class="actions" id="grade" hidden><button class="big warn" id="hard">헷갈렸어요</button><button class="big primary" id="easy">말했어요</button></div>`);
  const show=()=>{$('ans').hidden=false;$('grade').hidden=false;$('show').hidden=true;say(en)};
  $('show').onclick=show;
  if(SR)$('mic').onclick=async()=>{$('mic').disabled=true;const r=await listen([en,L0[3]],$('micOut'));$('mic').disabled=false;micResult(r,$('micOut'));show()};
  $('ans').onclick=()=>say(en);
  $('easy').onclick=()=>{logIt('said');grade(id,true);ses.queue.shift();ses.reviewed++;reviewCard()};
  $('hard').onclick=()=>{logIt('said');grade(id,false);ses.queue.shift();ses.again.push(id);ses.reviewed++;reviewCard()};
}
function lineHTML(l,i,mode,did){const me=l[0]==='B',hide=mode==='hideMe'&&me;did=did||(ses&&ses.dlg&&ses.dlg.id);
  return `<div class="line ${me?'me':'you'}" data-i="${i}"><span class="who">${me?'나':'상대'}</span><div class="bub"><p class="en">${hide?'<span class="blank">내 차례</span>':esc(l[1])}</p>${hide?'':rdHTML(l)}<p class="ko tr">${esc(l[2])}</p></div>${did&&!hide?starBtn(did+'#'+i):''}</div>`}
async function playLines(d,from=0,stopAt){
  const tok=ses.tok=Symbol();for(let i=from;i<(stopAt??d.lines.length);i++){if(!ses||ses.tok!==tok)return;
    document.querySelectorAll('.line').forEach(e=>{const on=+e.dataset.i===i;e.classList.toggle('playing',on);if(on)e.scrollIntoView({block:'nearest',behavior:'smooth'})});
    const l=d.lines[i];await say(l[1],{pitch:l[0]==='B'?1.05:.92});await wait(350)}
  document.querySelectorAll('.line').forEach(e=>e.classList.remove('playing'));
}
function dialogListen(){
  const d=ses.dlg;frame(1,`${esc(d.title)} <span class="muted">· ① 들어 보기</span>`,`
    <p class="hint">대화를 끝까지 들어 보세요. 줄을 누르면 그 줄만 다시 들려줘요.</p>
    <div class="talk">${d.lines.map((l,i)=>lineHTML(l,i)).join('')}</div>
    <div class="actions"><button class="big ghost" id="again">▶ 다시 듣기</button><button class="big primary" id="next">따라 말하기로</button></div>`);
  document.querySelectorAll('.line').forEach(e=>e.onclick=()=>{hush();say(d.lines[+e.dataset.i][1])});
  $('again').onclick=()=>{hush();playLines(d)};$('next').onclick=()=>{hush();dialogShadow(0)};
  setTimeout(()=>playLines(d),400);
}
function dialogShadow(i){
  const d=ses.dlg,l=d.lines[i];
  frame(1,`${esc(d.title)} <span class="muted">· ② 따라 말하기 ${i+1}/${d.lines.length}</span>`,shadowBody(l,d.id+'#'+i,i<d.lines.length-1?'따라 했어요 → 다음':'따라 했어요 → 역할 말하기'));
  bindShadow(l,()=>{i<d.lines.length-1?dialogShadow(i+1):dialogRole(0)});
}
/* 따라 말하기 카드 (v25): 자동 반복(듣기 → 내가 말할 틈) · 글자 가리기 · 느리게 · 녹음해서 원음과 비교 · 별표 */
function shadowBody(l,id,nextLabel){
  return `<p class="hint">듣고 바로 따라 말해요. <b>🔁 자동 ${S.reps}번</b>은 원음 → 말할 틈을 ${S.reps}번 반복해요. 익숙해지면 <b>🙈 글자 가리기</b>로 귀로만 따라 해 보세요.</p>
    <div class="card shadow ${S.blind?'blind':''}" id="shCard">${starBtn(id)}<p class="en big">${esc(l[1])}</p>${rdHTML(l)}<p class="ko tr">${esc(l[2])}</p><p class="peek">🙈 글자를 가렸어요 · 누르면 잠깐 보여요</p>
      <div class="dots" id="dots">${[...Array(S.reps)].map(()=>'<i></i>').join('')}</div></div>
    <div class="actions"><button class="big primary" id="auto">🔁 자동 ${S.reps}번</button><button class="big ghost" id="rep">▶ 듣기</button><button class="big ghost" id="slow">🐢 느리게</button></div>
    <div class="actions"><button class="big ghost" id="blind" aria-pressed="${!!S.blind}">${S.blind?'👀 글자 보기':'🙈 글자 가리기'}</button>${REC_OK?'<button class="big ghost" id="rec">⏺ 녹음 비교</button>':''}</div>
    <div class="mic" id="recOut"></div>
    <div class="actions"><button class="big primary" id="next">${nextLabel}</button></div>`;
}
function bindShadow(l,onNext){
  const tok=Symbol();ses.shTok=tok;const alive=()=>ses&&ses.shTok===tok;
  const card=$('shCard'),dots=[...document.querySelectorAll('#dots i')];
  const stopAuto=()=>{ses.autoOn=false;$('auto').textContent=`🔁 자동 ${S.reps}번`};
  $('rep').onclick=()=>{stopAuto();hush();say(l[1])};$('slow').onclick=()=>{stopAuto();hush();say(l[1],{rate:Math.min(.65,S.rate*.75)})};
  card.onclick=e=>{if(e.target.closest('.star'))return;if(card.classList.contains('blind')){card.classList.add('peeking');setTimeout(()=>card.classList.remove('peeking'),2500)}else say(l[1])};
  $('blind').onclick=()=>{S.blind=!S.blind;save();card.classList.toggle('blind',S.blind);$('blind').textContent=S.blind?'👀 글자 보기':'🙈 글자 가리기'};
  $('auto').onclick=async()=>{if(ses.autoOn){stopAuto();hush();return}ses.autoOn=true;$('auto').textContent='⏹ 멈추기';dots.forEach(x=>x.className='');
    for(let k=0;k<S.reps;k++){if(!alive()||!ses.autoOn)return;dots[k].className='now';const t0=Date.now();await say(l[1]);if(!alive()||!ses.autoOn)return;
      const dur=Date.now()-t0;dots[k].className='talk';await wait(Math.max(1400,dur*1.25+500));if(!alive()||!ses.autoOn)return;dots[k].className='ok';logIt('said')}
    if(alive()){stopAuto();$('next').classList.add('pulse')}};
  if(REC_OK)$('rec').onclick=()=>recCompare(l,$('rec'),$('recOut'));
  $('next').onclick=()=>{hush();stopRec();ses.autoOn=false;onNext()};
  setTimeout(()=>{if(alive())say(l[1])},250);
}
/* 녹음해서 원음과 비교 */
const REC_OK=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
let rec=null;
function stopRec(){if(rec){try{rec.r.state!=='inactive'&&rec.r.stop()}catch(e){}try{rec.s.getTracks().forEach(t=>t.stop())}catch(e){}clearTimeout(rec.to);rec=null}}
async function recCompare(l,btn,out){
  if(rec){rec.r.stop();return}
  hush();let s;try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){out.innerHTML='<span class="muted">마이크 권한이 없어서 녹음할 수 없어요.</span>';return}
  const r=new MediaRecorder(s),ch=[];rec={r,s};r.ondataavailable=e=>ch.push(e.data);
  r.onstop=async()=>{s.getTracks().forEach(t=>t.stop());clearTimeout(rec&&rec.to);rec=null;btn.textContent='⏺ 다시 녹음';
    const url=URL.createObjectURL(new Blob(ch,{type:r.mimeType||'audio/webm'}));
    out.innerHTML='<span class="muted">원음 → 내 목소리 순서로 들려줘요</span> <button class="mini" id="again2">▶ 다시 비교</button>';
    const play=async()=>{await say(l[1]);await wait(300);const a=new Audio(url);a.play().catch(()=>{})};
    out.querySelector('#again2').onclick=play;play()};
  r.start();btn.textContent='⏹ 녹음 끝';out.innerHTML='<span class="rec">● 녹음 중… 따라 말한 뒤 ⏹를 누르세요</span>';rec.to=setTimeout(()=>{try{r.stop()}catch(e){}},10000);
}
async function dialogRole(i){
  const d=ses.dlg;if(i>=d.lines.length)return dialogDone();ses.roleI=i;
  frame(1,`${esc(d.title)} <span class="muted">· ③ 내 역할 말하기</span>`,`
    <p class="hint">상대 말을 듣고, '나' 차례에는 한국어를 보고 ${C.langName}로 말해요.</p>
    <div class="talk">${d.lines.slice(0,i+1).map((l,k)=>k<i?lineHTML(l,k):lineHTML(l,k,'hideMe')).join('')}</div>
    <div class="mic" id="micOut"></div><div class="actions" id="act"></div>`);
  const l=d.lines[i],act=$('act');document.querySelector('.talk').lastElementChild.scrollIntoView({block:'nearest'});
  if(l[0]==='A'){act.innerHTML='<button class="big ghost" id="rep">▶ 다시 듣기</button><button class="big primary" id="next">다음</button>';$('rep').onclick=()=>say(l[1]);$('next').onclick=()=>{hush();dialogRole(i+1)};
    await say(l[1],{pitch:.92});if(S.auto&&d.lines[i+1]&&ses&&ses.roleI===i)dialogRole(i+1);return}
  act.innerHTML=`${SR?'<button class="big mic-btn" id="mic">🎤 말하기</button>':''}<button class="big ${SR?'ghost':'primary'}" id="show">정답 보기</button>`;
  const reveal=()=>{logIt('said');const p=document.querySelector('.talk').lastElementChild.querySelector('.en');p.textContent=l[1];if(l[3])p.insertAdjacentHTML('afterend',rdHTML(l));
    act.innerHTML='<button class="big ghost" id="rep">▶ 다시 듣기</button><button class="big primary" id="next">다음</button>';$('rep').onclick=()=>say(l[1]);$('next').onclick=()=>{hush();dialogRole(i+1)};say(l[1])};
  $('show').onclick=reveal;
  if(SR)$('mic').onclick=async()=>{$('mic').disabled=true;const r=await listen([l[1],l[3]],$('micOut'));micResult(r,$('micOut'));reveal()};
}
function dialogDone(){
  const d=ses.dlg;if(!S.done[d.id])logIt('newd');S.done[d.id]=true;d.lines.forEach((l,i)=>{if(l[0]==='B')addCard(d.id+'#'+i)});save();
  dialogPattern();
}
function dialogPattern(){
  const d=ses.dlg,p=d.pattern;if(!p)return finish();
  frame(2,`내 문장 만들기`,`
    <div class="card"><p class="muted">오늘의 문장 틀</p><p class="en big">${esc(p.frame)}</p>${p.rd&&p.rd!==p.frame?`<p class="rd">${esc(p.rd)}</p>`:''}${kpText(p.frame,p.rd)?`<p class="kp">${esc(kpText(p.frame,p.rd))}</p>`:''}<p class="ko tr">${esc(p.ko)}</p>
      <div class="ex">${p.ex.map(([e,k,r])=>`<button class="exl" data-t="${esc(e)}"><b>${esc(e)}</b>${r&&r.replace(/\s/g,'')!==e.replace(/\s/g,'')?`<span class="rd">${esc(r)}</span>`:''}${kpText(e,r)?`<span class="kp">${esc(kpText(e,r))}</span>`:''}<span class="tr">${esc(k)}</span></button>`).join('')}</div></div>
    <p class="hint">빈칸에 <b>내 이야기</b>를 넣어서 두세 번 소리 내 말해 보세요. 정답은 없어요.</p>
    <div class="mic" id="micOut"></div>
    <div class="actions">${SR?'<button class="big mic-btn" id="mic">🎤 말해 보기</button>':''}<button class="big primary" id="next">말해 봤어요</button></div>`);
  document.querySelectorAll('.exl').forEach(b=>b.onclick=()=>say(b.dataset.t));
  if(SR)$('mic').onclick=async()=>{const r=await listen(p.frame.replace('___',''),$('micOut'));$('micOut').innerHTML=r&&r.text?`<span class="good">좋아요!</span> <span class="heard">들린 말: ${esc(r.text)}</span>`:'<span class="muted">잘 안 들렸어요. 한 번 더!</span>'};
  $('next').onclick=()=>{logIt('said');finish()};
}
function finish(){
  hush();S.days[today()]=1;save();const st=streak(),r=ses?ses.reviewed:0,d=ses&&ses.dlg,sn=ses&&ses.starN;ses=null;
  $('app').innerHTML=`<div class="ses done"><div class="fire">${st}</div><h2>${st}일 연속!</h2>
    <p>${r?`복습 ${r}개`:''}${r&&d?' · ':''}${d?`새 대화 「${esc(d.title)}」`:''}${sn?`별표 문장 ${sn}개 따라 하기 끝!`:!r&&!d?'오늘 할 복습과 대화를 모두 마쳤어요.':' 끝!'}</p>
    <p class="muted">오늘 말한 '나' 문장은 내일·3일 뒤·1주 뒤에 복습으로 다시 나와요.</p>
    <button class="big primary" id="home">처음으로</button></div>`;
  $('home').onclick=home;
}

/* ── 별표 문장 (v25): 모아 보기 → 한 문장씩 따라 하기 ── */
function starList(){
  hush();const ids=Object.keys(S.star).filter(lineOf).sort((a,b)=>S.star[b]-S.star[a]);
  ses={queue:[],again:[],dlg:null,only:true,reviewed:0};
  $('app').innerHTML=`<div class="ses"><div class="stop"><button class="x" id="quit" aria-label="닫기">✕</button><div class="steps"><span class="now">⭐ 별표 문장 ${ids.length}개</span></div>${dispBar()}</div>
    <p class="hint">줄을 누르면 들려줘요. ☆를 다시 누르면 빠져요. 별표 문장은 복습에도 나와요.</p>
    <div class="talk">${ids.map((id,k)=>{const[di,li]=id.split('#');const l=lineOf(id);return lineHTML(l,k,null,di).replace(`data-star="${di}#${k}"`,`data-star="${id}"`)}).join('')}</div>
    <div class="actions"><button class="big primary" id="drill">🔁 한 문장씩 따라 하기</button></div></div>`;
  $('quit').onclick=()=>{hush();ses=null;home()};bindDisp();bindStars();
  document.querySelectorAll('.line').forEach(e=>e.onclick=()=>{hush();const l=lineOf(ids[+e.dataset.i]);say(l[1])});
  $('drill').onclick=()=>starDrill(ids,0);
}
function starDrill(ids,i){
  if(i>=ids.length){ses.starN=ids.length;finish();return}
  const id=ids[i],l=lineOf(id);
  $('app').innerHTML=`<div class="ses"><div class="stop"><button class="x" id="quit" aria-label="닫기">✕</button><div class="steps"><span class="now">⭐ 별표 문장 따라 하기 ${i+1}/${ids.length}</span></div>${dispBar()}</div><div id="body">${shadowBody(l,id,i<ids.length-1?'다음 문장':'끝내기')}</div></div>`;
  $('quit').onclick=()=>{hush();stopRec();ses=null;home()};bindDisp();bindStars();
  bindShadow(l,()=>starDrill(ids,i+1));
}

/* ── 듣기만 하기: 한국어 → (생각할 틈) → 외국어 두 번 ── */
let ear=null;
function stopListenOnly(){if(ear){ear.stop=true;ear=null}}
async function listenOnly(){
  const d=nextDialog()||DIALOGS[0],due=dueCards().map(lineOf).filter(Boolean);
  const mine=d.lines.filter(l=>l[0]==='B');
  /* 재생 목록: 오늘 대화 듣기 → 내 대사 말해 보기 → 복습 → 대화 한 번 더 */
  const Q=[];Q.push({k:'title',t:`오늘 대화 「${d.title}」`});d.lines.forEach(l=>Q.push({k:'line',l}));
  Q.push({k:'title',t:'이제 내 대사를 먼저 말해 봐요'});mine.forEach(l=>Q.push({k:'drill',l}));
  if(due.length){Q.push({k:'title',t:`복습 ${due.length}문장`});due.forEach(l=>Q.push({k:'drill',l}))}
  Q.push({k:'title',t:'마지막으로 대화를 한 번 더'});d.lines.forEach(l=>Q.push({k:'line',l}));
  const secs=Q.reduce((a,q)=>a+(q.k==='drill'?11:q.k==='line'?4:2),0);
  const me={stop:false,pause:false,skip:false};ear=me;
  $('app').innerHTML=`<div class="ses"><div class="stop"><button class="x" id="quit" aria-label="그만하기">✕</button><div class="steps"><span class="now">🎧 출퇴근 듣기 · 약 ${Math.max(1,Math.round(secs/60))}분</span></div></div>
    <div class="ebar"><i id="eBar"></i></div>
    <div class="card ear"><p class="muted" id="eN"></p><p class="ko big" id="eK"></p><p class="en big" id="eE"></p></div>
    <p class="hint">한국어가 나오면 멈춘 사이에 먼저 말해 보세요. 화면이 꺼지면 소리가 멈출 수 있어요(화면 켜 둔 채 주머니에).</p>
    <div class="actions"><button class="big ghost" id="pause">⏸ 잠깐 멈춤</button><button class="big ghost" id="skip">⏭ 다음</button></div>
    <div class="actions"><button class="big ghost" id="stop">그만하기</button></div></div>`;
  $('quit').onclick=$('stop').onclick=()=>{hush();stopListenOnly();home()};
  $('pause').onclick=()=>{me.pause=!me.pause;$('pause').textContent=me.pause?'▶ 계속':'⏸ 잠깐 멈춤';if(me.pause)hush()};
  $('skip').onclick=()=>{me.skip=true;hush()};
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(e){}
  const hold=async()=>{while(me.pause&&!me.stop)await wait(300)};
  const step=async(fn)=>{await hold();if(me.stop||me.skip)return false;await fn();return !(me.stop||me.skip)};
  for(let k=0;k<Q.length;k++){if(me.stop)return;me.skip=false;const q=Q[k];$('eBar').style.width=(k/Q.length*100)+'%';
    if(q.k==='title'){$('eN').textContent=q.t;$('eK').textContent='';$('eE').textContent='';await step(()=>say(q.t,{lang:'ko-KR',rate:1.05}));await wait(400);continue}
    const l=q.l,kk=kpOf(l[1],l[3]),txt=l[1]+(l[3]&&l[3].replace(/\s/g,'')!==l[1].replace(/\s/g,'')?'\n'+l[3]:'')+(kk&&S.disp.kp?'\n'+kk:'');
    if(q.k==='line'){$('eK').textContent=(l[0]==='B'?'나: ':'상대: ')+l[2];$('eE').textContent=txt;await step(()=>say(l[1],{pitch:l[0]==='B'?1.05:.92}));await wait(300);continue}
    $('eK').textContent=l[2];$('eE').textContent='';
    if(!await step(()=>say(l[2],{lang:'ko-KR',rate:1})))continue;if(!await step(()=>wait(2600)))continue;
    $('eE').textContent=txt;if(!await step(()=>say(l[1])))continue;await wait(600);if(!await step(()=>say(l[1])))continue;await wait(900)}
  if(!me.stop){$('eBar').style.width='100%';S.days[today()]=1;logIt('ear');$('eN').textContent='';$('eK').textContent='다 들었어요! 수고했어요';$('eE').textContent='';say(C.lang.startsWith('ja')?'おつかれさまでした':'Great job!')}
}

/* 다른 기기에 설치: QR 크게 보기 */
function openShare(){
  const url=location.href.split(/[?#]/)[0];let qr='';
  try{const q=qrcode(0,'M');q.addData(url);q.make();qr=q.createSvgTag({cellSize:4,margin:0,scalable:true})}catch(e){}
  const ov=document.createElement('div');ov.className='share';ov.innerHTML=`<div class="sbox" role="dialog" aria-label="다른 기기에 설치">
    <div class="shead"><h2>다른 기기에 설치</h2><button class="x" aria-label="닫기">✕</button></div>
    ${qr?`<div class="qr">${qr}</div>`:'<p class="muted">QR을 만들려면 인터넷 연결이 필요해요. 아래 주소를 옮겨 주세요.</p>'}
    <ol class="ssteps"><li>설치할 휴대폰·태블릿의 <b>카메라</b>로 QR을 찍어요.</li><li>뜨는 주소를 눌러 <b>Chrome</b>(또는 삼성 인터넷)으로 열어요.</li><li>메뉴 ⋮ → <b>홈 화면에 추가 → 설치</b>를 눌러요.</li></ol>
    <p class="url">${esc(url)}</p><div class="row"><button class="primary" id="copyUrl">주소 복사</button></div>
    <p class="muted small">진도는 기기마다 따로 저장돼요. 옮기려면 첫 화면 아래 '진도 저장하기' 파일을 새 기기에서 '진도 불러오기' 하세요.</p></div>`;
  document.body.appendChild(ov);const close=()=>ov.remove();
  ov.querySelector('.x').onclick=close;ov.onclick=e=>{if(e.target===ov)close()};
  ov.querySelector('#copyUrl').onclick=()=>{const b=ov.querySelector('#copyUrl'),ok=()=>{b.textContent='복사했어요';setTimeout(()=>b.textContent='주소 복사',1500)};
    try{navigator.clipboard.writeText(url).then(ok,()=>getSelection().selectAllChildren(ov.querySelector('.url')))}catch(e){getSelection().selectAllChildren(ov.querySelector('.url'))}};
}
window.openShare=openShare;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.deferredPrompt=e});
home();
})();
