{
const cv=$('road'),g=cv.getContext('2d'),her=$('herald');let W=0,H=0,raf=0,run=0,last=0,T=0,pp=[],arches=[],petals=[],love=0,wave=0,clop=0;
const LINES=['개선장군께서 돌아오셨다!','오늘 무슨 일을 이루셨습니까?','아무 일도 이루지 않으셨다!','와아아아!','그래도 돌아오셨다!','그거면 됐다!','장군! 장군! 장군!','빈손이시다!','짐이 없으시다! 완벽하다!','저 여유를 보라!','길을 비켜라! 아니, 더 가까이!','전리품은 필요 없다!','장군이 오신 게 승리다!','내일도 아무것도 안 하셔도 된다!','와아아아!'];
const SIGN=['환영','오신 것만으로','빈손 대환영','만세','잘 오셨소'];
const COL=['#c22f3f','#e8a02c','#2f5fa8','#fff1cf','#7a3f8f','#e9744a'],SKIN=['#f3c39d','#e3a87f','#c98a62'],HAIR=['#2a1712','#4a2a1c','#6b4630','#d8cfc6'];
// 사람 그림을 미리 그려둔다 (팔 두 가지)
const spr=[];
function sprites(){for(let i=0;i<14;i++){const c=pick(COL),s=pick(SKIN),h=pick(HAIR),fl=pick(COL),k=i%3;spr.push([0,1].map(f=>{const o=document.createElement('canvas');o.width=150;o.height=260;const x=o.getContext('2d');x.lineCap='round';
 const arm=(a,b,c1,d)=>{x.strokeStyle=c;x.lineWidth=17;x.beginPath();x.moveTo(a,b);x.lineTo(c1,d);x.stroke();x.fillStyle=s;x.beginPath();x.arc(c1,d-6,10,0,7);x.fill()};
 const hx=f?122:110,hy=f?72:58;
 if(k===0){x.strokeStyle='#7a4a26';x.lineWidth=5;x.beginPath();x.moveTo(hx,hy+8);x.lineTo(hx+4,4);x.stroke();x.fillStyle=fl;x.beginPath();x.moveTo(hx+4,4);x.quadraticCurveTo(hx-18,f?0:16,hx-44,10);x.lineTo(hx-44,36);x.quadraticCurveTo(hx-18,f?28:42,hx+3,34);x.fill()}
 arm(94,142,hx,hy);if(k===1){arm(56,142,f?28:42,f?72:56);x.fillStyle='#ff9fb2';for(const[a,b]of[[-7,0],[7,0],[0,-7],[0,7]]){x.beginPath();x.arc(hx+a,hy-18+b,7,0,7);x.fill()}x.fillStyle='#f6c044';x.beginPath();x.arc(hx,hy-18,5,0,7);x.fill()}else arm(56,142,f?30:24,f?92:80);
 x.fillStyle=c;x.beginPath();x.moveTo(42,260);x.quadraticCurveTo(34,132,75,128);x.quadraticCurveTo(116,132,108,260);x.fill();x.fillStyle='#0002';x.beginPath();x.moveTo(42,260);x.quadraticCurveTo(34,132,75,128);x.quadraticCurveTo(54,170,62,260);x.fill();
 x.fillStyle=s;x.beginPath();x.ellipse(75,96,25,30,0,0,7);x.fill();x.fillStyle=h;x.beginPath();x.arc(75,88,28,Math.PI,0);x.quadraticCurveTo(98,78,75,76);x.quadraticCurveTo(52,78,47,88);x.fill();if(i%2){x.fillRect(46,86,9,34);x.fillRect(95,86,9,34)}
 x.fillStyle='#2a1712';x.beginPath();x.arc(66,95,3,0,7);x.arc(84,95,3,0,7);x.fill();x.fillStyle='#8a2c30';x.beginPath();x.ellipse(75,110,8,f?9:5,0,0,7);x.fill();return o}))}}
const FAR=22,person=z=>({z,x:(Math.random()<.5?-1:1)*R(1.55,4.6),s:Math.random()*14|0,o:R(0,9),h:R(.9,1.12)});
function size(){const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);if(still)frame(0)}
const ro=new ResizeObserver(size);ro.observe(cv);
function arch(a,F,hy){const k=F/a.z,cx=W/2,y=hy+1.55*k,p=(x,w,t,b,c)=>{g.fillStyle=c;g.fillRect(cx+x*k,y-t*k,w*k,(t-b)*k)};
 p(-1.5,.42,3.5,0,'#f3dfbd');p(1.08,.42,3.5,0,'#f3dfbd');p(-1.5,.12,3.5,0,'#d6b487');p(1.08,.12,3.5,0,'#d6b487');
 g.fillStyle='#e9cfa5';g.beginPath();g.moveTo(cx-1.5*k,y-2.6*k);g.lineTo(cx-1.08*k,y-2.6*k);g.quadraticCurveTo(cx,y-4.1*k,cx+1.08*k,y-2.6*k);g.lineTo(cx+1.5*k,y-2.6*k);g.lineTo(cx+1.5*k,y-4.4*k);g.lineTo(cx-1.5*k,y-4.4*k);g.fill();p(-1.62,3.24,4.6,4.36,'#f8e8ca');
 p(-1.42,.26,2.4,1.3,'#c22f3f');p(1.16,.26,2.4,1.3,'#c22f3f');
 if(k>24&&y-3.82*k>150){g.fillStyle='#7d1420';g.textAlign='center';g.font=`${.42*k}px "Black Han Sans",sans-serif`;g.fillText(a.t,cx,y-3.82*k,2.7*k)}}
function horse(b){const u=Math.min(W*.5,H*.3,250)/200;g.save();g.translate(W/2+Math.sin(T*3.2)*3*u,H+10+b*u);g.scale(u,u);
 g.fillStyle='#6b3f26';g.beginPath();g.moveTo(-82,0);g.quadraticCurveTo(-62,-120,-34,-176);g.lineTo(-38,-218);g.quadraticCurveTo(-18,-208,-13,-184);g.lineTo(13,-184);g.quadraticCurveTo(18,-208,38,-218);g.lineTo(34,-176);g.quadraticCurveTo(62,-120,82,0);g.fill();
 g.fillStyle='#8a5636';g.beginPath();g.moveTo(-82,0);g.quadraticCurveTo(-62,-120,-34,-176);g.quadraticCurveTo(-32,-90,-36,0);g.fill();
 g.fillStyle='#2a1712';g.beginPath();g.moveTo(-15,-192);g.quadraticCurveTo(0,-206,15,-192);for(let i=0;i<5;i++)g.quadraticCurveTo(30+(i%2)*7,-172+i*36,17+i,-154+i*36);g.lineTo(-20,0);for(let i=4;i>=0;i--)g.quadraticCurveTo(-32,-172+i*36,-17,-170+i*36);g.fill();
 g.strokeStyle='#c22f3f';g.lineWidth=8;g.beginPath();g.moveTo(-46,-138);g.quadraticCurveTo(-96,-60,-70,4);g.moveTo(46,-138);g.quadraticCurveTo(96,-60,70,4);g.stroke();g.fillStyle='#f6c044';g.beginPath();g.arc(-46,-138,8,0,7);g.arc(46,-138,8,0,7);g.fill();g.restore();
 if(wave>0){const e=Math.min(1,wave*2,(3-wave)*3);g.save();g.translate(W*.84,H+190*u-e*330*u);g.rotate(Math.sin(T*9)*.24-.1);g.scale(u,u);g.fillStyle='#b3202f';g.fillRect(-30,70,60,230);g.fillStyle='#e8a02c';g.fillRect(-36,58,72,24);g.fillStyle='#f3c39d';g.beginPath();g.roundRect(-30,-16,60,80,22);g.fill();for(let i=0;i<4;i++){g.beginPath();g.roundRect(-30+i*15.5,-66+[8,0,2,14][i],13.5,70,7);g.fill()}g.save();g.translate(-26,34);g.rotate(-.8);g.beginPath();g.roundRect(-8,-46,16,54,8);g.fill();g.restore();g.restore()}}
function frame(dt){
 T+=dt;const hy=H*.44,F=Math.min(H*.62,W*1.15),sp=(.9)*dt;love=Math.max(0,love-dt*.25);wave=Math.max(0,wave-dt);
 let s=g.createLinearGradient(0,0,0,hy);s.addColorStop(0,'#3f93cc');s.addColorStop(1,'#bfe0e6');g.fillStyle=s;g.fillRect(0,0,W,hy+2);
 g.fillStyle='#fff6df';for(const[x,y]of[[.2,.2],[.84,.28],[.58,.12]])for(const[a,b,r]of[[-44,8,26],[-10,-6,40],[34,4,30],[62,12,18]]){g.beginPath();g.arc(W*x+a,H*y+b,r,0,7);g.fill()}
 g.fillStyle='#d9b98c';for(let i=0;i<17;i++){const w=W/15,h=24+(i*37%46);g.fillRect(i*w-w*.6,hy-h,w*.94,h+4)}g.fillStyle='#b98f62';for(let i=0;i<17;i++){const w=W/15,h=24+(i*37%46);g.fillRect(i*w-w*.6,hy-h,w*.25,h+4)}
 g.fillStyle='#d9a566';g.fillRect(0,hy,W,H-hy);const e=(x,z)=>[W/2+x*F/z,hy+1.55*F/z];
 g.fillStyle='#f0d3a0';g.beginPath();g.moveTo(...e(-1.3,FAR));g.lineTo(...e(1.3,FAR));g.lineTo(...e(1.3,.7));g.lineTo(...e(-1.3,.7));g.fill();
 g.fillStyle='#c22f3f';g.beginPath();g.moveTo(...e(-.55,FAR));g.lineTo(...e(.55,FAR));g.lineTo(...e(.55,.7));g.lineTo(...e(-.55,.7));g.fill();
 for(const p of pp){p.z-=sp;if(p.z<.95)Object.assign(p,person(FAR))}for(const a of arches){a.z-=sp;if(a.z<.55){a.z+=33;a.t=pick(SIGN)}}
 const L=[...pp,...arches.filter(a=>a.z<FAR)].sort((a,b)=>b.z-a.z);
 for(const p of L){if(p.t){arch(p,F,hy);continue}const k=F/p.z,j=Math.abs(Math.sin(T*(5+love*3)+p.o))*(.1+love*.12),h=1.75*k*p.h,w=h*150/260,x=W/2+p.x*k;if(x<-w||x>W+w)continue;g.globalAlpha=Math.min(1,(FAR-p.z)/3);g.drawImage(spr[p.s][Math.sin(T*8+p.o)>0?1:0],x-w/2,hy+1.55*k-h*.93-j*k,w,h);g.globalAlpha=1}
 const want=60+love*120;while(petals.length<want)petals.push({x:R(0,W),y:R(-H,0),v:R(60,150),r:R(4,8),a:R(0,7),c:pick(['#ff9fb2','#fff6df','#c22f3f','#f6c044'])});
 petals=petals.filter(p=>{p.y+=p.v*dt;p.a+=dt*3;g.fillStyle=p.c;g.beginPath();g.ellipse(p.x+Math.sin(p.a)*18,p.y,p.r,p.r*Math.abs(Math.cos(p.a))+1,p.a,0,7);g.fill();if(p.y>H+10){if(petals.length>want+4)return false;p.y=-10;p.x=R(0,W)}return true});
 horse(Math.abs(Math.sin(T*3.2))*9);
 clop-=dt;if(clop<0&&dt){clop=.49;S.burst(.04,700,3,.5);S.later(()=>S.burst(.04,560,3,.4),150)}}
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;frame(dt);raf=requestAnimationFrame(loop)}
async function talk(id){let i=0;await sleep(500);while(id===run){const l=LINES[i%LINES.length];her.textContent=l;if(i%LINES.length===0)S.fanfare();S.roar(4.4,l.startsWith('와')?.16:.08,l.startsWith('와')?5:1);S.applause(4.4,l.startsWith('와')?260:120,1);if(l.startsWith('와'))love=1;i++;await sleep(3700)}}
let greeted=-1e4;
function greet(){S.on();love=Math.min(1.6,love+.8);if(performance.now()-greeted<1500)return;greeted=performance.now();S.roar(3,.14,1);S.applause(3,240,.9)} // 연타해도 환호를 겹치지 않는다
$('tcard').onclick=()=>keepsake('개선장군','아무 일도 이루지 않고 돌아오다',['그래도 돌아오셨다. 그거면 됐다.'],(p,w,h)=>{const s=Math.max(w/cv.width,h/cv.height),W=cv.width*s,H=cv.height*s;p.drawImage(cv,(w-W)/2,(h-H)*.5,W,H)});
$('wave').onclick=()=>{wave=3;greet();if(still)frame(0)};
cv.onpointerdown=e=>{greet();for(let i=0;i<14;i++)petals.push({x:e.offsetX+R(-50,50),y:e.offsetY+R(-50,20),v:R(50,170),r:R(5,9),a:R(0,7),c:pick(['#ff9fb2','#fff6df','#c22f3f'])})};
rooms.triumph={name:'개선장군',enter(){run++;if(!spr.length)sprites();pp=Array.from({length:130},()=>person(R(1,FAR)));arches=[8,19,30].map((z,i)=>({z,t:SIGN[i]}));petals=[];T=0;love=.6;wave=0;her.textContent='';size();talk(run);if(still)frame(0);else{last=performance.now();raf=requestAnimationFrame(loop)}},leave(){run++;cancelAnimationFrame(raf)}};
}
