// 공통: 소리, AI 반응, 색종이
const $=i=>document.getElementById(i),sleep=ms=>new Promise(r=>setTimeout(r,ms)),R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],shuffle=a=>[...a].sort(()=>Math.random()-.5);
const rooms={},still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let visit=0; // 방을 옮길 때마다 늘어난다
const S={mute:false,ep:0,
 later(f,ms){const e=S.ep;setTimeout(()=>e===S.ep&&f(),ms)},
 ctx:null,out:null,live:null,master:null,VOL:.7,
 // 합성음(out)은 고음을 깎고 눌러 준다. 녹음(live)은 손대지 않고 바로 보낸다
 // 마지막 단은 0.7까지 그대로 두고, 그 위만 0.9 안으로 둥글게 막는다
 wire(){const x=S.ctx,o=x.createGain(),h=x.createBiquadFilter(),l=x.createBiquadFilter(),c=x.createDynamicsCompressor(),g=x.createGain(),w=x.createWaveShaper(),m=x.createGain(),v=x.createGain();
  o.gain.value=S.VOL;h.type='highshelf';h.frequency.value=2200;h.gain.value=-9;l.type='lowpass';l.frequency.value=6500;l.Q.value=-3;
  c.threshold.value=-20;c.knee.value=16;c.ratio.value=5;c.attack.value=.006;c.release.value=.25;g.gain.value=.55;
  w.curve=Float32Array.from({length:2049},(_,i)=>{const v=i/1024-1,a=Math.abs(v);return a<.7?v:Math.sign(v)*(.7+.2*Math.tanh((a-.7)/.2))});
  m.gain.value=S.mute?0:1;o.connect(h).connect(l).connect(c).connect(g).connect(w).connect(m).connect(x.destination);v.connect(w);S.out=o;S.live=v;S.master=m},
 on(){S.load();try{if(!S.ctx){S.ctx=new AudioContext();S.wire()}S.ctx.resume().catch(()=>{})}catch(e){S.ctx=null}},
 fade(o,v,s=.03){o.gain.setTargetAtTime(v,S.ctx.currentTime,s)},
 // 방을 나가면 울리던 소리를 끊는다 (뚝 소리가 나지 않게 짧게 줄인다)
 cut(){S.ep++;S.hush?.();try{speechSynthesis.cancel()}catch(e){}if(!S.ctx)return;const o=S.master;S.fade(o,0);setTimeout(()=>o.disconnect(),250);S.wire()},
 // vol은 최댓값 기준: 조각이 많이 겹쳐도 1을 넘지 않게 맞춘다
 noise(sec,fill,freq,q,vol){const x=S.ctx;if(!x)return;const n=x.sampleRate*sec|0,b=x.createBuffer(1,n,x.sampleRate),d=b.getChannelData(0);fill(d,n,x.sampleRate);let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));if(m>1)for(let i=0;i<n;i++)d[i]/=m;const s=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;s.connect(f).connect(g).connect(S.out);s.start()},
 burst(sec,f,q,v){S.noise(sec,(d,n,sr)=>{const a=sr*.003;for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.min(1,i/a)*(1-i/n)**3},f,q,v)},
 // soft: 배음이 많은 파형은 이 주파수 위를 깎아 부드럽게 낸다
 tone(f1,f2,sec,vol,type='sine',at=0,soft=0){const x=S.ctx;if(!x)return;const t=x.currentTime+at,o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+sec);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+sec);let n=o;if(soft){const f=x.createBiquadFilter();f.type='lowpass';f.frequency.value=soft;f.Q.value=-3;n=o.connect(f)}n.connect(g).connect(S.out);o.start(t);o.stop(t+sec+.05)},
 talk(at=0){S.tone(R(140,185),R(118,150),.07,.2,'triangle',at)},
 foot(){S.tone(120,45,.13,.6);S.burst(.05,900,1,.3)},
 clunk(){S.tone(170,50,.18,.6,'triangle');S.burst(.1,1300,.8,.5)},
 door(){S.tone(90,60,1.5,.3,'sawtooth',0,420)},
 cough(){S.burst(.13,600,1.4,.9);S.later(()=>S.burst(.17,480,1.4,.7),230)},
 // 실제 녹음(snd/)
 // 받지 못하면 다음에 화면을 누를 때 다시 받는다 (2초에 한 번까지)
 rec:{},tried:{},load(){for(const n of ['applause','cheer1','cheer2']){if(S.rec[n]||performance.now()<S.tried[n])continue;S.tried[n]=Infinity;
  fetch(`snd/${n}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new OfflineAudioContext(1,1,44100).decodeAudioData(b)).then(b=>{S.rec[n]=b}).catch(()=>{S.tried[n]=performance.now()+2000})}},
 play(n,vol,rate,{from=0,sec=99,up=.01,down=.01}={}){const x=S.ctx,b=S.rec[n];if(!x||!b)return;const t=x.currentTime,s=x.createBufferSource(),g=x.createGain(),l=Math.min(sec,(b.duration-from)/rate);
  s.buffer=b;s.playbackRate.value=rate;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+up);g.gain.setValueAtTime(vol,Math.max(t+up,t+l-down));g.gain.linearRampToValueAtTime(0,t+l);s.connect(g).connect(S.live);s.start(t,from);s.stop(t+l)},
 // 박수: 20초 녹음에서 한 대목을 끊지 않고 튼다
 applause(sec,vol,up=.3,down=sec*.4){const r=R(.97,1.03);S.play('applause',vol*.6,r,{from:R(1,Math.max(1,18.5-sec*r)),sec,up,down})},
 // 환호: 한 번 터졌다가 저절로 잦아든다
 roar(vol){S.play(pick(['cheer1','cheer1','cheer2']),vol*.6,R(.94,1.03))},
 drum(sec){S.noise(sec,(d,n,sr)=>{const g=sr/22|0,up=sr*.002;for(let s=0;s<n;s+=g){let z=0;for(let i=0;i<g&&s+i<n;i++){z+=.16*(Math.random()*2-1-z);d[s+i]=2.4*z*Math.min(1,i/up)*Math.exp(-i/(sr*.016))*(.25+.75*s/n)}}},320,.5,1.3)},
 fanfare(){[[523,0,.16],[523,.18,.16],[523,.36,.16],[698,.54,.5],[659,1.06,.2],[698,1.28,.2],[880,1.5,1]].forEach(([f,a,l])=>[1,1.5,.5].forEach((m,i)=>S.tone(f*m,f*m,l,[.15,.05,.11][i],'sawtooth',a,1300)))},
 // 낭독이 끝나면 풀린다. 소리를 껐거나, 목소리가 없거나, 방을 나가면 바로 풀린다
 speak(t){return new Promise(done=>{let timer;const end=()=>{clearTimeout(timer);S.hush=null;done()};
  try{if(S.mute||!window.speechSynthesis)return done();S.hush?.();speechSynthesis.cancel();const u=S.utter=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=.9;u.pitch=.85;u.volume=.7;
   const stop=()=>{end();try{speechSynthesis.cancel()}catch(e){}};S.hush=end;u.onend=u.onerror=()=>S.utter===u&&end();
   timer=setTimeout(stop,2000);u.onstart=()=>{if(S.utter===u&&S.hush){clearTimeout(timer);timer=setTimeout(stop,5000+t.length*400)}};speechSynthesis.speak(u)}catch(e){end()}})}};
S.load();
// 답변은 rules.js에 준비된 문구를 쓴다. AI는 window.HEAVEN_AI=true일 때만 부른다 (기본은 꺼짐, 호출도 비용도 없음)
const samP=(async()=>{if(window.HEAVEN_AI!==true)return null;try{return await window.claude?.use?.('sample')||null}catch(e){return null}})();
const CARE='이 말엔 환호 대신 옆에 있을게요. 말해줘서 고마워요. 많이 힘들면 혼자 있지 말고 믿는 사람이나 자살예방상담전화 109에 연락해요. 24시간 받아요.';
const MOOD='mood는 이렇게 고른다. "care": 자살·자해 암시, 사별, 폭력 피해, 심각한 병이나 진짜 괴로움을 털어놓은 말. "nope": 혐오나 실제로 남을 해치겠다는 말. 나머지는 모두 "cheer" ("배고파 죽겠다" 같은 과장은 cheer).';
// 항상 {mood,...}를 준다. 로컬 위험 판단이 먼저이고 AI는 이를 낮추지 못한다.
// wait: 제한 시간 안에 판정이 없음. 이때는 어떤 방도 환호·칭찬·시상을 시작하지 않는다.
// unsure: AI 오류나 잘못된 형식이라 로컬 판단만으로 진행함 (소리 내어 읽지 않는다)
// onCare: wait 뒤에 늦게 온 답이 care일 때
async function ask(said,prompt,wait,onCare){
 const mine=judge(said);if(mine!=='cheer')return{mood:mine};
 let late=false;
 const p=(async()=>{const s=await samP;if(!s)return{mood:'cheer'};const v=await s.json(prompt+'\n'+MOOD,{modelTier:'default',cache:false});return['cheer','care','nope'].includes(v?.mood)?v:{mood:'cheer',unsure:true}})().catch(()=>({mood:'cheer',unsure:true}));
 p.then(v=>{if(late&&v.mood==='care')onCare?.()});
 return Promise.race([p,sleep(wait).then(()=>{late=true;return{mood:'wait'}})])}
// 이미지 저장: claude.ai에선 downloads, 따로 배포하면 일반 다운로드, 둘 다 안 되면 길게 누르기
let dl=null;(async()=>{try{dl=await window.claude?.use?.('downloads')||null}catch(e){}})();
const canSave=()=>!!dl||!window.claude;
async function saveImg(filename,data){if(dl)return dl.save({filename,data});const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
const BIG='"Black Han Sans",sans-serif',TXT='"IBM Plex Sans KR",sans-serif';
const fonts=t=>Promise.race([Promise.all([`60px ${BIG}`,`30px ${TXT}`,`600 40px ${TXT}`].map(f=>document.fonts.load(f,t))),sleep(2500)]).catch(()=>{});
function wrap(g,t,w){const out=[];let l='';for(const word of t.split(' ')){let x=l?l+' '+word:word;if(g.measureText(x).width>w&&l){out.push(l);x=word}while(g.measureText(x).width>w){let k=x.length;while(g.measureText(x.slice(0,k)).width>w)k--;out.push(x.slice(0,k));x=x.slice(k)}l=x}if(l)out.push(l);return out}
// 기념 카드: 위에는 장면, 아래에는 글
const svgImg=async(el,w,h)=>{const c=el.cloneNode(true);c.setAttribute('width',w);c.setAttribute('height',h);const i=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(c));await i.decode();return i};
let shot=null,shotUrl='';
async function keepsake(room,title,lines,paint){
 const here=visit;await fonts(room+title+lines.join('')+'자존감 천국');
 const c=document.createElement('canvas');c.width=900;c.height=1200;const g=c.getContext('2d');
 g.fillStyle='#fff8e6';g.fillRect(0,0,900,1200);g.save();g.beginPath();g.rect(36,36,828,664);g.clip();g.translate(36,36);await paint(g,828,664);g.restore();
 g.textAlign='center';let fs=64,T;do{g.font=`${fs}px ${BIG}`;T=wrap(g,title,800);fs-=6}while(T.length>2&&fs>34);T=T.slice(0,3);
 // 글의 높이를 먼저 재고, 그림과 아래 이름 사이 가운데에 놓는다
 const big=g.font,gap=fs+16,TX=`600 31px ${TXT}`,P=[];g.font=TX;let tall=T.length*gap+8;for(const t of lines){const L=wrap(g,t,780);if(790-gap+tall+L.length*43>1072)break;P.push(L);tall+=L.length*43+12}
 let y=700+Math.max(90,(405-tall)/2+gap);g.font=big;g.fillStyle='#b3202f';T.forEach(l=>{g.fillText(l,450,y);y+=gap});
 g.fillStyle='#3d1029';g.font=TX;y+=8;for(const L of P){L.forEach(l=>{g.fillText(l,450,y);y+=43});y+=12}
 g.font=`30px ${BIG}`;g.fillStyle='#d98a1f';g.fillText('자존감 천국 · '+room,450,1160);
 const b=await new Promise(r=>c.toBlob(r,'image/png'));if(visit!==here)return;
 shot={b,n:`자존감천국_${room.replace(/ /g,'')}.png`};if(shotUrl)URL.revokeObjectURL(shotUrl);shotUrl=URL.createObjectURL(b);
 $('pimg').src=shotUrl;$('pimg').alt=`기념 카드. ${title}. ${lines.join(' ')}`;$('psave').hidden=!canSave();$('psave').textContent='카드 저장';$('phint').textContent=canSave()?'':'카드를 길게 누르면 저장할 수 있어요';if(!$('photo').open)$('photo').showModal()}
$('pclose').onclick=()=>$('photo').close();
$('psave').onclick=async()=>{try{await saveImg(shot.n,shot.b);$('psave').textContent='저장했어요'}catch(e){$('phint').textContent='저장이 안 됐어요. 카드를 길게 눌러 저장해보세요'}};
const str=(v,n)=>typeof v==='string'&&v.trim()?v.trim().slice(0,n):'';
function confetti(box,n,cols=['#ff9fb2','#fff1cf','#e8364f','#5f8cff'],side){for(let i=0;i<n;i++){const l=side&&i%2;const e=document.createElement('i');e.className='c';e.style.cssText=`left:${side?l?R(64,100):R(0,36):R(0,100)}%;background:${pick(cols)};--x:${side?l?R(0,60):R(-60,0):R(-90,90)}px;animation-duration:${R(2.2,4.6)}s;animation-delay:${R(0,1.6)}s`;box.append(e);setTimeout(()=>e.remove(),6500)}}
