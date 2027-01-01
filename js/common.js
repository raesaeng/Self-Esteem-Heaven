// 공통: 소리, AI 반응, 색종이
const $=i=>document.getElementById(i),sleep=ms=>new Promise(r=>setTimeout(r,ms)),R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],shuffle=a=>[...a].sort(()=>Math.random()-.5);
const rooms={},still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const S={mute:false,ctx:null,out:null,
 on(){try{if(!S.ctx){S.ctx=new AudioContext();S.out=S.ctx.createGain();S.out.gain.value=S.mute?0:.8;S.out.connect(S.ctx.createDynamicsCompressor()).connect(S.ctx.destination)}S.ctx.resume().catch(()=>{})}catch(e){S.ctx=null}},
 // 방을 나가면 울리던 소리를 끊는다
 cut(){try{speechSynthesis.cancel()}catch(e){}if(!S.ctx)return;S.out.disconnect();S.out=S.ctx.createGain();S.out.gain.value=S.mute?0:.8;S.out.connect(S.ctx.createDynamicsCompressor()).connect(S.ctx.destination)},
 ready(){return S.ctx&&S.ctx.state==='running'||S.ctx},
 noise(sec,fill,freq,q,vol){const x=S.ctx;if(!x)return;const n=x.sampleRate*sec|0,b=x.createBuffer(1,n,x.sampleRate);fill(b.getChannelData(0),n,x.sampleRate);const s=x.createBufferSource(),f=x.createBiquadFilter(),g=x.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;s.connect(f).connect(g).connect(S.out);s.start()},
 burst(sec,f,q,v){S.noise(sec,(d,n)=>{for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3},f,q,v)},
 tone(f1,f2,sec,vol,type='sine',at=0){const x=S.ctx;if(!x)return;const t=x.currentTime+at,o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+sec);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+sec);o.connect(g).connect(S.out);o.start(t);o.stop(t+sec+.05)},
 foot(){S.tone(120,45,.13,.8);S.burst(.05,1800,1,.5)},
 clunk(){S.tone(190,50,.16,1,'square');S.burst(.12,2600,.8,1.4)},
 cough(){S.burst(.13,700,1.4,1.1);setTimeout(()=>S.burst(.17,560,1.4,.9),230)},
 applause(sec,dense,vol){S.noise(sec,(d,n,sr)=>{for(let k=0;k<sec*dense;k++){const p=Math.random(),env=Math.min(1,p*14)*(1-p)**.7,s=p*n|0,l=sr*R(.006,.016)|0,a=env*R(.25,1);for(let i=0;i<l&&s+i<n;i++)d[s+i]+=(Math.random()*2-1)*a*(1-i/l)**2}},1500,.45,vol)},
 roar(sec,vol,whistle=4){const x=S.ctx;if(!x)return;const t=x.currentTime,f=x.createBiquadFilter(),g=x.createGain();f.type='bandpass';f.Q.value=1.3;f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1150,t+.5);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.3);g.gain.linearRampToValueAtTime(vol*.6,t+sec*.6);g.gain.linearRampToValueAtTime(.0001,t+sec);f.connect(g).connect(S.out);
  for(let i=0;i<20;i++){const o=x.createOscillator(),b=R(150,520);o.type='sawtooth';o.frequency.setValueAtTime(b*.75,t);o.frequency.linearRampToValueAtTime(b*1.12,t+R(.3,.9));o.frequency.linearRampToValueAtTime(b*.8,t+sec);o.detune.value=R(-40,40);o.connect(f);o.start(t+R(0,.25));o.stop(t+sec)}
  for(let i=0;i<whistle;i++)S.tone(R(1500,1900),R(2500,3100),R(.3,.6),.1,'sine',R(.5,sec*.7))},
 drum(sec){S.noise(sec,(d,n,sr)=>{const g=sr/24|0;for(let s=0;s<n;s+=g)for(let i=0;i<g&&s+i<n;i++)d[s+i]=(Math.random()*2-1)*Math.exp(-i/(sr*.012))*(.25+.75*s/n)},900,.5,1.6)},
 fanfare(){[[523,0,.16],[523,.18,.16],[523,.36,.16],[698,.54,.5],[659,1.06,.2],[698,1.28,.2],[880,1.5,1]].forEach(([f,a,l])=>[1,1.5,.5].forEach((m,i)=>S.tone(f*m,f*m,l,[.13,.05,.08][i],'sawtooth',a)))},
 speak(t){try{if(S.mute||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=.85;u.pitch=.6;speechSynthesis.speak(u)}catch(e){}}};
const samP=(async()=>{try{return await window.claude?.use?.('sample')||null}catch(e){return null}})();
const HARD=/죽고\s*싶|죽을래|죽어\s*버리|자살|자해|살기\s*싫|살고\s*싶지\s*않|사라지고\s*싶|뛰어내리|유서|목숨/;
const CARE='이 말엔 환호 대신 옆에 있을게요. 말해줘서 고마워요. 많이 힘들면 혼자 있지 말고 믿는 사람이나 자살예방상담전화 109에 연락해요. 24시간 받아요.';
const MOOD='mood는 이렇게 고른다. "care": 자살·자해 암시, 사별, 폭력 피해, 심각한 병이나 진짜 괴로움을 털어놓은 말. "nope": 혐오나 실제로 남을 해치겠다는 말. 나머지는 모두 "cheer" ("배고파 죽겠다" 같은 과장은 cheer).';
// v: 답(없으면 null). onCare: 늦게 온 답이 care일 때
async function ask(said,prompt,wait,onCare){
 if(HARD.test(said))return{mood:'care'};
 let late=false;
 const p=(async()=>{const s=await samP;if(!s)return null;const v=await s.json(prompt+'\n'+MOOD,{modelTier:'default',cache:false});return v&&typeof v==='object'?v:null})().catch(()=>null);
 p.then(v=>{if(late&&v?.mood==='care')onCare?.()});
 const v=await Promise.race([p,sleep(wait).then(()=>null)]);late=!v;return v}
const str=(v,n)=>typeof v==='string'&&v.trim()?v.trim().slice(0,n):'';
function confetti(box,n,cols=['#ff9fb2','#fff1cf','#e8364f','#5f8cff']){for(let i=0;i<n;i++){const e=document.createElement('i');e.className='c';e.style.cssText=`left:${R(0,100)}%;background:${pick(cols)};--x:${R(-90,90)}px;animation-duration:${R(2.2,4.6)}s;animation-delay:${R(0,1.6)}s`;box.append(e);setTimeout(()=>e.remove(),6500)}}
