// 방 이동
{
let cur=null;
function go(){const k=location.hash.slice(1),r=Object.hasOwn(rooms,k)?k:null;if(r===cur&&cur!==null)return;visit++;if($('photo').open)$('photo').close();if(cur){rooms[cur].leave();S.cut();$('r-'+cur).hidden=true}cur=r;$('hub').hidden=!!r;$('bar').hidden=!r;if(r){$('rn').textContent=rooms[r].name;$('r-'+r).hidden=false;rooms[r].enter()}}
addEventListener('hashchange',go);
addEventListener('pointerdown',()=>S.on(),true);addEventListener('click',()=>S.on(),true);
$('back').onclick=()=>{location.hash='';go()};
$('snd').onclick=()=>{S.mute=!S.mute;$('snd').textContent=S.mute?'소리 켜기':'소리 끄기';if(S.master)S.fade(S.master,S.mute?0:1);if(S.mute){S.hush?.();try{speechSynthesis.cancel()}catch(e){}}};
const F=['ps','os','an','at'],hot=window.claude?.hot;hot?.snapshot?.(()=>Object.fromEntries(F.map(i=>[i,$(i).value])));
const boot=d=>{F.forEach(i=>{if(d?.[i])$(i).value=d[i]});go()};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
