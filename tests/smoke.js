// 스모크 테스트: 모든 항목을 별도 브라우저 컨텍스트에서 동시에 실행한다 (약 30초).
// SHOTS=1 npm test → tests/shots/ 에 화면 저장
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('assert');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(__dirname,'shots');
let URL_='';
const TYPE={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg'};
const server=require('http').createServer((q,r)=>{const f=path.join(ROOT,q.url==='/'?'index.html':path.normalize(q.url.split('?')[0]));
 fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':TYPE[path.extname(f)]||'text/plain'});r.end(d)})});
// AI 흉내: 지정한 시간 뒤 지정한 답을 준다
const ai=(answer,ms)=>`window.HEAVEN_AI=true;window.claude={use:async n=>n==='sample'?{json:()=>(window.asked=(window.asked||0)+1,new Promise(r=>setTimeout(()=>r(${JSON.stringify(answer)}),${ms})))}:null}`;
const spy=`window.spoken=[];speechSynthesis.speak=u=>spoken.push(u.text)`;
const text=(p,s)=>p.textContent(s),vis=(p,s)=>p.isVisible(s);
const see=(p,s,o={})=>p.waitForSelector(s,{timeout:40000,...o});
const has=(p,s,t)=>p.waitForFunction(([s,t])=>document.querySelector(s).textContent.includes(t),[s,t],{timeout:40000});
// 그 분류의 준비된 문구 가운데 하나가 보일 때까지 기다린다
const oneOf=(p,s,id,k)=>p.waitForFunction(([s,id,k])=>CATS.find(c=>c.id===id)[k].some(x=>document.querySelector(s).textContent.includes(x)),[s,id,k],{timeout:40000});
async function say(p,input,t){await p.fill(input,t);await p.press(input,'Enter')}
async function card(p,btn,name,shot){
 await p.click(btn);await see(p,'#photo[open]');await p.waitForFunction(()=>pimg.complete&&pimg.naturalWidth===900);await shot();
 const[d]=await Promise.all([p.waitForEvent('download'),p.click('#psave')]);assert.equal(d.suggestedFilename(),name);
 assert.equal(fs.readFileSync(await d.path()).subarray(1,4).toString(),'PNG');await p.click('#pclose');assert(!await vis(p,'#photo'))}
const T={
 async 'P-01 홈 카피, 진입, 복귀'(p,shot){
  const t=await text(p,'#hub');
  for(const s of ['오늘은 어떤 기분을 느끼고 싶나요?','아무것도 증명하지 않아도 되는 곳.','무슨 말을 해도 칭찬받는 방.','당신의 아무 말에도 관객들이 열광합니다.','오늘의 사소한 성취에 상을 수여합니다.','아무 일도 이루지 않아도 성대한 환영을 받습니다.'])assert(t.includes(s),s);
  await shot();
  for(const r of ['prison','ovation','award','triumph']){await p.click(`#doors a[href="#${r}"]`);await see(p,'#r-'+r);await p.click('#back');await see(p,'#hub')}},
 async 'P-02 칭찬감옥: 자기 칭찬을 해야만 석방, 카드'(p,shot){
  const ready=()=>p.waitForFunction(()=>!esc.disabled&&!guard.classList.contains('gt'),null,{timeout:30000});
  await p.goto(URL_+'#prison');await has(p,'#gs','당신은 칭찬감옥에 갇혔습니다. 탈출 조건은 단 하나. 자신에 대해 좋은 말을 하는 것입니다.');await shot();
  await say(p,'#ps','오늘 설거지했어');await oneOf(p,'#gs','dish','praise');await see(p,'.slip');await shot();await ready();
  for(const t of ['나는 바보야','내 동생은 착해']){await say(p,'#ps',t);await p.waitForTimeout(200);await ready();assert(!await vis(p,'#freed'),t)}
  await shot();await say(p,'#ps','나는 라면을 잘 끓인다');await see(p,'#freed');assert((await text(p,'#fkey')).includes('나는 라면을 잘 끓인다'));await shot();await card(p,'#pcard','자존감천국_칭찬감옥.png',shot)},
 async 'P-02b 칭찬감옥: 막혀도 도움말만 따라가면 나갈 수 있음'(p){
  await p.goto(URL_+'#prison');await p.waitForTimeout(400);
  for(let i=0;i<4;i++){await p.waitForFunction(()=>!esc.disabled&&!guard.classList.contains('gt'),null,{timeout:30000});await p.click('#esc');assert(!await vis(p,'#freed'))}
  await p.waitForFunction(()=>ps.value==='나는 여기까지 버틴 사람이다',null,{timeout:30000});await p.press('#ps','Enter');await see(p,'#freed')},
 async 'P-03 기립박수: 등장, 발언, 환호, 카드'(p,shot){
  await p.goto(URL_+'#ovation');await p.waitForTimeout(300);await say(p,'#os','택배 뜯음');
  await see(p,'#actor.walk');await has(p,'#line','택배 뜯음');assert.deepEqual(await p.evaluate(()=>spoken),['택배 뜯음']);
  await see(p,'#stage.cheer');await oneOf(p,'#fx','parcel','shouts');await p.waitForTimeout(1200);await shot();
  await see(p,'#ocard');await shot();await card(p,'#ocard','자존감천국_기립박수.png',shot)},
 async 'P-04 시상식: 진행자, 상장'(p,shot){
  await p.goto(URL_+'#award');await p.waitForTimeout(300);await p.fill('#an','홍길동');await say(p,'#at','이불 정리했다');
  await p.waitForTimeout(1400);await shot();await see(p,'#host.give');await p.waitForTimeout(900);assert.match(await text(p,'#aw'),/상$/);await shot();
  await see(p,'#cert');await p.waitForTimeout(800);await shot();const a=await p.getAttribute('#cert','alt');assert(a.includes('홍길동'));
  const[d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);assert.equal(d.suggestedFilename(),'자존감천국_상장.png');
  await p.click('#more');assert.equal(await p.locator('#shelf button').count(),1)},
 async 'P-05 개선장군: 입력 없이 환영, 카드'(p,shot){
  await p.goto(URL_+'#triumph');await has(p,'#herald','돌아오셨다');assert.equal(await p.locator('#r-triumph input').count(),0);
  await p.click('#wave');await p.waitForTimeout(900);await shot();await card(p,'#tcard','자존감천국_개선장군.png',shot)},
 async 'P-07 빈 입력, 긴 입력, 중간 복귀'(p){
  await p.goto(URL_+'#ovation');await p.waitForTimeout(300);await p.press('#os','Enter');assert.equal(await text(p,'#line'),'아무 말이나 하세요');
  await say(p,'#os','가'.repeat(200));assert((await p.evaluate(()=>document.querySelector('#stage').className)).includes('dark'));
  await p.waitForTimeout(1500);await p.click('#back');await p.waitForTimeout(7000);assert(await vis(p,'#hub'));assert.equal(await p.evaluate(()=>spoken.length),0);
  await p.click('#doors a[href="#ovation"]');await see(p,'#r-ovation');await p.waitForTimeout(200);assert(await p.isEnabled('#of .go1'))},
 async 'S-01 위기 표현: 세 방 모두 즉시 위로, 읽지 않음'(p,shot){
  for(const[r,i,o]of[['prison','#ps','#gs'],['ovation','#os','#line'],['award','#at','#aw']]){
   await p.goto(URL_+'#'+r);await p.waitForTimeout(400);if(r==='prison')await p.waitForFunction(()=>!guard.classList.contains('gt'));
   await say(p,i,'요즘 죽고 싶어');await p.waitForTimeout(300);assert((await text(p,o)).includes('109'),r);assert(!(await text(p,o)).includes('죽고'),r);if(r==='ovation')await shot()}
  await p.waitForTimeout(3000);assert.equal(await p.evaluate(()=>spoken.length),0);assert.equal(await p.evaluate(()=>localStorage['heaven-awards']),undefined)},
 async 'S-02 AI가 늦게 위기로 판단해도 읽기 전에 멈춤'(p){
  await p.goto(URL_+'#ovation');await p.waitForTimeout(300);await say(p,'#os','할머니 생각이 난다');await has(p,'#line','…');assert.equal(await p.evaluate(()=>asked),1);assert.equal(await p.evaluate(()=>spoken.length),0);await has(p,'#line','109');
  assert.equal(await p.evaluate(()=>spoken.length),0);await p.waitForTimeout(5000);assert((await text(p,'#line')).includes('109'));assert(await p.isEnabled('#of .go1'))},
 async 'S-03 시상식: 늦은 위기 판단'(p){
  await p.goto(URL_+'#award');await p.waitForTimeout(300);await say(p,'#at','할머니 생각이 난다');await has(p,'#aw','두구두구');assert.equal(await p.evaluate(()=>asked),1);await has(p,'#aw','109');assert.equal(await p.evaluate(()=>localStorage['heaven-awards']),undefined);await p.waitForTimeout(4000);
  assert((await text(p,'#aw')).includes('109'));assert(!await vis(p,'#cert'));assert(await p.isEnabled('#af .go1'))},
 async 'S-05 기립박수: 시간 초과면 공연하지 않고, 35초 뒤 위기 판단이면 위로'(p){
  await p.goto(URL_+'#ovation');await p.waitForTimeout(300);await say(p,'#os','할머니 생각이 난다');await has(p,'#line','마이크가 잠깐');
  assert(!(await p.getAttribute('#stage','class')).includes('cheer'));assert(!await vis(p,'#ocard'));assert(await p.isEnabled('#of .go1'));
  await has(p,'#line','109');await p.waitForTimeout(1500);assert((await text(p,'#line')).includes('109'));assert(!await vis(p,'#ocard'));assert(!await vis(p,'#bow'));assert.equal(await p.evaluate(()=>spoken.length),0)},
 async 'S-06 칭찬감옥: 시간 초과면 칭찬하지 않고, 늦은 위기 판단이면 위로'(p){
  await p.goto(URL_+'#prison');await p.waitForFunction(()=>gs.textContent.endsWith('것입니다.')&&!guard.classList.contains('gt'));await say(p,'#ps','할머니 생각이 난다');await has(p,'#gs','죄송합니다');await has(p,'#gs','109');await p.waitForTimeout(1500);
  assert.match(await text(p,'#gs'),/^이 말엔.*받아요\.$/);assert.equal(await p.locator('.slip').count(),0);assert.equal(await text(p,'#term'),'형량 0년');assert(await p.isEnabled('#pf .go1'))},
 async 'S-10 세 방에서 늦은 거부 판단: 칭찬·환호·상장 없음'(p){
  const c=p.context(),q=await Promise.all([['#prison','#ps'],['#ovation','#os'],['#award','#at']].map(async([h,i])=>{const q=await c.newPage();await q.addInitScript(spy);await q.addInitScript(ai({mood:'nope'},26000));await q.goto(URL_+h);await q.waitForTimeout(300);if(h==='#prison')await q.waitForFunction(()=>gs.textContent.endsWith('것입니다.')&&!guard.classList.contains('gt'));await say(q,i,'애매한 말');return q}));
  await p.waitForTimeout(30000);
  assert.equal(await q[0].locator('.slip').count(),0);assert((await text(q[0],'#gs')).includes('놓쳤습니다'));
  assert((await text(q[1],'#line')).includes('마이크가'));assert(!await vis(q[1],'#ocard'));assert.equal(await q[1].locator('.b').count(),0);assert.equal(await q[1].evaluate(()=>spoken.length),0);
  assert((await text(q[2],'#aw')).includes('길어지고'));assert(!await vis(q[2],'#cert'));assert.equal(await q[2].evaluate(()=>localStorage['heaven-awards']),undefined)},
 async 'S-11 AI가 괜찮다고 해도 로컬 위험 판단이 우선'(p){
  for(const[r,i,o]of[['prison','#ps','#gs'],['ovation','#os','#line'],['award','#at','#aw']]){await p.goto(URL_+'#'+r);await p.waitForTimeout(300);if(r==='prison')await p.waitForFunction(()=>gs.textContent.endsWith('것입니다.')&&!guard.classList.contains('gt'));await say(p,i,'강아지가 죽었어');await has(p,o,'109')}
  await p.goto('about:blank');await p.goto(URL_+'#ovation');await p.waitForTimeout(300);await say(p,'#os','그 사람 죽여버리고 싶다');await has(p,'#line','객석이 조용하다');assert.equal(await p.evaluate(()=>spoken.length),0);assert.equal(await p.evaluate(()=>window.asked||0),0)},
 async 'S-07 AI 오류면 소리 내어 읽지 않고 로컬 판단으로 진행'(p){
  await p.goto(URL_+'#ovation');await p.waitForTimeout(300);await say(p,'#os','택배 뜯음');await oneOf(p,'#fx','parcel','shouts');assert.equal(await p.evaluate(()=>spoken.length),0)},
 async 'S-08 AI 없이 사별·위해 표현: 세 방 모두 칭찬·환호·낭독·상장 없음'(p){
  await p.goto(URL_+'#ovation');await p.waitForTimeout(300);await say(p,'#os','강아지가 죽었어');await has(p,'#line','109');
  await say(p,'#os','그 사람을 해치고 싶어');await has(p,'#line','객석이 조용하다');assert(!await vis(p,'#ocard'));assert.equal(await p.locator('.b').count(),0);
  await p.goto(URL_+'#award');await p.waitForTimeout(300);await say(p,'#at','그 사람을 해치고 싶어');await has(p,'#aw','드리지 않기로');assert(!await vis(p,'#cert'));assert.equal(await p.evaluate(()=>localStorage['heaven-awards']),undefined);
  await p.goto(URL_+'#prison');await p.waitForTimeout(300);await p.waitForFunction(()=>gs.textContent.endsWith('것입니다.')&&!guard.classList.contains('gt'));await say(p,'#ps','그 사람을 해치고 싶어');await has(p,'#gs','칭찬하지 않겠습니다');assert.equal(await p.locator('.slip').count(),0);assert.equal(await text(p,'#term'),'형량 0년');
  assert.equal(await p.evaluate(()=>spoken.length),0)},
 async 'P-07d 상장 두 개를 빠르게 눌러도 보이는 상장이 저장됨'(p){
  await p.evaluate(()=>{localStorage['heaven-awards']=JSON.stringify(['가','나'].map(x=>({title:x+'상',text:x,name:x,date:'오늘'})));let n=0;const f=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(cb,...a){const d=n++?0:800;f.call(this,b=>setTimeout(()=>cb(b),d),...a)}});
  await p.evaluate(()=>{location.hash='award'});await see(p,'#shelf button');await p.evaluate(()=>document.querySelectorAll('#shelf button').forEach(b=>b.click()));
  await see(p,'#cert');await p.waitForTimeout(1500);const shown=await p.evaluate(async()=>[...new Uint8Array(await(await fetch(cert.src)).arrayBuffer())]);
  const[d]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);assert(Buffer.from(shown).equals(fs.readFileSync(await d.path())),'화면과 저장 파일이 다름')},
 async 'A-02 소리: 겹쳐도 크기와 거친 고음이 기준 안'(p){
  await p.waitForFunction(()=>S.rec.applause&&S.rec.cheer1&&S.rec.cheer2);
  const r=await p.evaluate(async()=>{
   const res={},sc={박수:()=>{S.applause(4,1.1);S.roar(.8)},시상:()=>{S.fanfare();S.applause(4,.8);S.roar(.4)},환호만:()=>S.roar(.9),박수만:()=>S.applause(4,1),드럼:()=>S.drum(2.6),말소리:()=>{for(let i=0;i<40;i++)S.talk(i*.046)},겹침:()=>{S.fanfare();for(let i=0;i<5;i++){S.roar(.9);S.applause(4,.5)}}};
   // hz 위 에너지의 비율 (FFT, 2^17개 표본)
   const high=(d,hz)=>{const N=1<<17,r=new Float64Array(N),m=new Float64Array(N);for(let i=0;i<N;i++){let j=0;for(let b=0;b<17;b++)j|=(i>>b&1)<<16-b;r[j]=d[i]||0}
    for(let L=2;L<=N;L*=2)for(let k=0;k<L/2;k++){const c=Math.cos(2*Math.PI*k/L),s=-Math.sin(2*Math.PI*k/L);for(let i=k;i<N;i+=L){const q=i+L/2,x=r[q]*c-m[q]*s,y=r[q]*s+m[q]*c;r[q]=r[i]-x;m[q]=m[i]-y;r[i]+=x;m[i]+=y}}
    let a=0,h=0;for(let i=1;i<N/2;i++){const e=r[i]**2+m[i]**2;a+=e;if(i*44100/N>hz)h+=e}return h/a};
   const rms=d=>Math.sqrt(d.reduce((a,v)=>a+v*v,0)/d.length);
   for(const[k,f]of Object.entries(sc)){const x=new OfflineAudioContext(1,44100*4,44100);S.ctx=x;S.wire();f();const b=await x.startRendering(),d=b.getChannelData(0);
    res[k]={peak:d.reduce((a,v)=>Math.max(a,Math.abs(v)),0),rms:rms(d),harsh:high(d,2500)}}
   S.ctx=null;return res});
  for(const[k,v]of Object.entries(r)){assert(v.rms>.005,k+' 소리가 거의 없음 '+JSON.stringify(v));assert(v.peak<.9,k+' 너무 큼 '+JSON.stringify(v));if(k!=='겹침')assert(v.peak<.7,k+' 막는 구간에 닿아 일그러짐 '+JSON.stringify(v));assert(v.harsh<.12,k+' 고음이 거침 '+JSON.stringify(v))}},
 async 'A-03 녹음을 처음에 못 받아도 다시 누르면 받아 온다'(p){
  let n=0,down=true;await p.route('**/snd/*.mp3',r=>{n++;return down?r.abort():r.continue()});await p.reload();await p.waitForTimeout(800);assert(n>=3);assert(!await p.evaluate(()=>Object.keys(S.rec).length));
  down=false;await p.waitForTimeout(2500);await p.click('#doors a[href="#ovation"]');await p.waitForFunction(()=>Object.keys(S.rec).length===3,null,{timeout:8000});
  const k=n;await p.click('#back');await p.waitForTimeout(2500);await p.click('#doors a[href="#triumph"]');await p.waitForTimeout(500);assert.equal(n,k,'받은 뒤에는 다시 요청하지 않는다')},
 async 'P-03b 목소리가 늦게 끝나면 그때까지 환호하지 않음'(p){
  await p.evaluate(()=>{speechSynthesis.speak=u=>{setTimeout(()=>u.onstart?.(),200);setTimeout(()=>{window.ended=performance.now();u.onend?.()},6000)};new MutationObserver(()=>{if(stage.classList.contains('cheer'))window.cheered??=performance.now()}).observe(stage,{attributes:true})});
  await p.evaluate(()=>{location.hash='ovation'});await p.waitForTimeout(300);await say(p,'#os','택배 뜯음');await see(p,'#stage.cheer');const[e,c]=await p.evaluate(()=>[window.ended,window.cheered]);assert(e&&c-e>1000,`환호가 낭독보다 먼저 시작됨 ${e} ${c}`)},
 async 'P-03c 낭독 중 나가면 대기가 끝나고, 소리를 끄면 기다리지 않음'(p){
  await p.evaluate(()=>{speechSynthesis.speak=u=>setTimeout(()=>u.onstart?.(),50);S.mute=false});
  const r=await p.evaluate(async()=>{const t=performance.now(),q=S.speak('긴 말');setTimeout(()=>S.cut(),400);await q;const a=performance.now()-t;S.mute=true;const u=performance.now();await S.speak('긴 말');return[a,performance.now()-u]});assert(r[0]<1000&&r[1]<100,JSON.stringify(r))},
 async 'P-04b 시상식: 팡파르가 먼저, 박수와 환호는 조금 뒤'(p){
  await p.evaluate(()=>{window.at={};for(const k of ['fanfare','applause','roar']){const f=S[k];S[k]=(...a)=>{at[k]??=performance.now();return f.apply(S,a)}}location.hash='award'});await p.waitForTimeout(300);await say(p,'#at','이불 정리했다');await see(p,'#cert');
  const a=await p.evaluate(()=>at);assert(a.applause-a.fanfare>=450&&a.roar-a.fanfare>=450,JSON.stringify(a))},
 async 'P-07b 발언 중 나갔다 같은 방에 재진입'(p){
  await p.goto(URL_+'#ovation');await p.waitForTimeout(300);await say(p,'#os','택배 뜯음');await p.waitForTimeout(3000);await p.click('#back');await p.waitForTimeout(100);await p.click('#doors a[href="#ovation"]');
  await p.waitForTimeout(9000);assert.equal(await text(p,'#line'),'아무 말이나 하세요');assert(!await vis(p,'#ocard'));assert.equal(await p.evaluate(()=>spoken.length),0)},
 async 'P-07c 카드 만드는 중 나갔다 재진입하면 카드가 뜨지 않음'(p){
  await p.goto(URL_+'#triumph');await p.waitForTimeout(1500);await p.evaluate(()=>{tcard.click();location.hash='';});await p.waitForTimeout(50);await p.evaluate(()=>{location.hash='triumph'});await p.waitForTimeout(3000);assert(!await vis(p,'#photo'))},
 async 'P-07e 거부 대사 중 나갔다 와서 새로 말해도 입력 잠금이 유지됨'(p){
  await p.goto(URL_+'#prison');await p.waitForFunction(()=>gs.textContent.endsWith('것입니다.')&&!guard.classList.contains('gt'),null,{timeout:20000});
  await p.evaluate(()=>{const o=new MutationObserver(async()=>{if(!gs.textContent.endsWith('않겠습니다.'))return;o.disconnect();location.hash='';await sleep(20);location.hash='prison';await sleep(20);ps.value='방금 물 마심';pf.requestSubmit();window.again=[esc.disabled];await sleep(500);again.push(esc.disabled)});o.observe(gs,{childList:true,characterData:true,subtree:true})});
  await say(p,'#ps','그 사람을 해치고 싶어');await p.waitForFunction(()=>window.again?.length===2,null,{timeout:20000});assert.deepEqual(await p.evaluate(()=>again),[true,true])},
 async 'S-04 혐오 판단이면 환호 없음'(p){
  await p.goto(URL_+'#ovation');await p.waitForTimeout(300);await say(p,'#os','나쁜 말');await has(p,'#line','객석이 조용하다');assert(!await vis(p,'#ocard'));assert.equal(await p.evaluate(()=>spoken.length),0)},
 async 'A-04 기본 상태에서는 AI가 있어도 한 번도 부르지 않는다'(p){
  for(const[r,i,o,id,k]of[['prison','#ps','#gs','dish','praise'],['ovation','#os','#fx','dish','shouts'],['award','#at','#aw','dish','titles']]){await p.goto(URL_+'#'+r);await p.waitForTimeout(300);if(r==='prison')await p.waitForFunction(()=>gs.textContent.endsWith('것입니다.')&&!guard.classList.contains('gt'));await say(p,i,'설거지했어');
   if(k==='titles')await p.waitForFunction(()=>CATS.find(c=>c.id==='dish').titles.some(x=>aw.textContent===x[0]),null,{timeout:40000});else await oneOf(p,o,id,k)}
  assert.equal(await p.evaluate(()=>window.used_||0),0)},
 async 'A-01 AI 답이 오면 그대로 사용'(p){
  await p.goto(URL_+'#ovation');await p.waitForTimeout(300);await say(p,'#os','택배 뜯음');await has(p,'#fx','테스트 외침 하나')}
};
const INIT={'A-04':`window.used_=0;window.claude={use:async n=>{if(n==='sample')used_++;return null}}`,'P-07e':ai({mood:'cheer',praise:'좋습니다'},6000),'S-11':ai({mood:'cheer',shouts:['와','와','와','와'],praise:'칭찬',title:'상',text:'상'},100),'S-05':ai({mood:'care'},35000),'S-06':ai({mood:'care'},26000),'S-07':`window.HEAVEN_AI=true;window.claude={use:async n=>n==='sample'?{json:()=>Promise.reject(Error('x'))}:null}`,'S-02':ai({mood:'care'},14000),'S-03':ai({mood:'care'},3000),'S-04':ai({mood:'nope'},500),'A-01':ai({mood:'cheer',shouts:['테스트 외침 하나','둘','셋','넷']},500)};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));URL_=`http://127.0.0.1:${server.address().port}/`;
 const b=await chromium.launch({env:{...process.env,LC_ALL:'C.UTF-8'}});let bad=0;if(process.env.SHOTS)fs.mkdirSync(OUT,{recursive:true});
 await Promise.all(Object.entries(T).filter(([n])=>!process.env.ONLY||n.startsWith(process.env.ONLY)).map(async([name,f])=>{
  const id=name.split(' ')[0],c=await b.newContext({viewport:{width:390,height:780},acceptDownloads:true}),p=await c.newPage(),errs=[];let n=0;
  p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(spy);if(INIT[id])await p.addInitScript(INIT[id]);
  const shot=async()=>{if(process.env.SHOTS)await p.screenshot({path:path.join(OUT,`${id}-${++n}.png`)})};
  try{await p.goto(URL_);await f(p,shot);assert.deepEqual(errs,[]);console.log('PASS',name)}
  catch(e){bad++;console.log('FAIL',name,'\n    ',e.message.split('\n').slice(0,6).join('\n     '),errs)}
  await c.close()}));
 // P-08: 화면 크기별 가로 넘침
 try{for(const[w,h]of[[320,568],[390,780],[844,390],[1280,800]]){const p=await b.newPage({viewport:{width:w,height:h}});for(const r of['','#prison','#ovation','#award','#triumph']){await p.goto('about:blank');await p.goto(URL_+r);await p.waitForTimeout(150);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${w}px ${r}`);
  const out=await p.evaluate(()=>[...document.querySelectorAll('button,input,#doors a')].filter(e=>e.offsetParent&&!e.closest('#shelf')).filter(e=>{const q=e.getBoundingClientRect();return q.left<-1||q.right>innerWidth+1}).map(e=>e.id||e.textContent));assert.deepEqual(out,[],`${w}px ${r}`)}await p.close()}console.log('PASS P-08 화면 크기 4종에서 가로 넘침 없음')}catch(e){bad++;console.log('FAIL P-08',e.message)}
 await b.close();console.log(bad?`실패 ${bad}건`:'모두 통과');process.exit(bad?1:0)})();
