// A shadow root isolates the diagrams and controls from the benchmark styles.
(() => {
const host = document.querySelector('nms-player');
const root = host.attachShadow({mode:'open'});
root.innerHTML = `
<link rel="stylesheet" href="style.css?v=lang-1">
<div id="stage">
<div class="player" id="player" tabindex="0" role="region" aria-label="NMS playback" data-label-key="playback">
<div class="rail"><div id="round" data-i18n="setup">Setup</div><div id="phases"></div></div>
<div class="twins">
<article id="hard" class="hard">
<div class="title"><h2><i data-icon="hard"></i>Hard NMS</h2><span class="numbers"></span></div>
<div class="graph"></div><div class="message"><strong></strong><p></p></div>
<div class="keep"><span data-i18n="order">Kept</span><div></div></div>
</article>
<article id="soft" class="soft">
<div class="title"><h2 data-i18n="linear"><i data-icon="soft"></i>Linear Soft-NMS</h2><span class="numbers"></span></div>
<div class="graph"></div><div class="message"><strong></strong><p></p></div>
<div class="keep"><span data-i18n="order">Kept</span><div></div></div>
</article></div>
<div class="controls">
<div class="transport">
<button id="prev" aria-label="Previous step" data-label-key="prevStep" title="Previous step" data-icon="prev"></button>
<button id="play" aria-label="Play" data-label-key="play"></button>
<button id="next" aria-label="Next step" data-label-key="nextStep" title="Next step" data-icon="next"></button></div>
<div class="scrub"><input id="seek" type="range" value="0" min="0" step="0.01" max="37.6" aria-label="Playback position" data-label-key="position"><div id="marks"></div></div>
<div class="time"><b id="timer">00:00</b> / 00:38</div>
<div class="tools"><button id="replay" aria-label="Restart" data-label-key="replay" title="Restart" data-icon="reset"></button><label><select id="speed" aria-label="Playback speed" data-label-key="speed"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><i data-icon="down"></i></label>
<button id="expand" aria-label="Expand demo" data-label-key="expand" title="Expand demo" data-icon="expand"></button></div>
</div>
</div>
<div class="legend"><span data-i18n="low"><i class="pts"></i>Low-score center</span><span data-i18n="selected"><i class="key choose"></i>Selected</span><span data-i18n="above"><i class="key hit"></i>Above threshold</span><span data-i18n="kept"><i class="key kept">✓</i>Kept</span></div>
</div>
<dialog id="guide"><form method="dialog"><button data-icon="close" aria-label="Close" data-label-key="close"></button></form><h2 data-i18n="guide">Playback controls</h2><p data-i18n="guideIntro">Both methods start with 48 boxes of the same class. Each side uses eight slots. Hard NMS uses 64-pixel bins. Linear Soft-NMS uses 87-pixel bins. The six labeled boxes lead the six nonempty bins.</p><p data-i18n="guideSteps">Select a stage, drag the timeline or use the arrow buttons to inspect each round.</p><div data-i18n="playPause">Play or pause <kbd data-i18n="space">Space</kbd></div><div data-i18n="step">Step back / forward <kbd>← / →</kbd></div><div data-i18n="exit">Exit or close help <kbd>Esc</kbd></div></dialog>
`;
translateLabels(root);
const $ = id => root.getElementById(id) || document.getElementById(id);
const header = document.querySelector("header");
new ResizeObserver(() => host.style.setProperty("--header-height", header.offsetHeight + "px")).observe(header);
const icons={
 hard:'<rect x="3" y="3" width="13" height="13" rx="2"/><path d="M10 19v1a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-1" stroke-dasharray="3 3"/>',
 soft:'<rect x="3" y="3" width="13" height="13" rx="2"/><rect x="9" y="9" width="12" height="12" rx="2" fill="currentColor" fill-opacity=".18"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4 2.2Q12 12 12 13.5M12 17h.01"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 prev:'<path d="M5 5v14M19 5 8 12l11 7Z" fill="currentColor"/>',
 next:'<path d="M19 5v14M5 5l11 7-11 7Z" fill="currentColor"/>',
 pause:'<path d="M7 5h3v14H7zM15 5h3v14h-3z" fill="currentColor"/>',
 play:'<path d="m7 4 13 8-13 8z" fill="currentColor"/>',
 reset:'<path d="M3 4v6h6M3.5 10a9 9 0 1 1 1.7 8"/>',
 expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 bins:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
 best:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
 scan:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M5 12h14"/>',
 adjust:'<path d="M3 7h5m4 0h9M3 17h9m4 0h5"/><circle cx="10" cy="7" r="2.5"/><circle cx="14" cy="17" r="2.5"/>',
 done:'<path d="m4 12 5 5L20 6"/>'
};
function icon(name,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'}
[...root.querySelectorAll('[data-icon]'), ...document.querySelectorAll('[data-icon]')].forEach(el=>{const n=el.dataset.icon;el.innerHTML=icon(n,n==='down'?15:n==='hard'||n==='soft'?23:20)});
const items=data.items,ink='#172b41',slate='#496379',muted='#647b90',blue='#285fdb',green='#008375',orange='#c4570b',red='#b7393a',white='#fff';
const text=(x,y,t,sz=18,c=ink,w=500,a='start')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-weight="'+w+'" font-size="'+sz+'" text-anchor="'+a+'">'+t+'</text>';
const mid=(x,y,t,sz=18,c=ink,w=500)=>text(x,y,t,sz,c,w,'middle');
const right=(x,y,t,sz=18,c=ink,w=500)=>text(x,y,t,sz,c,w,'end');
const rect=(x,y,w,h,c,r=0,ext='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+ext+'/>';
const line=(x,y,m,n,c,w=1,ext='')=>'<line x1="'+x+'" x2="'+m+'" y1="'+y+'" y2="'+n+'" stroke="'+c+'" stroke-width="'+w+'" '+ext+'/>';
const dot=(x,y,r,c,ext='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+ext+'/>';
const trans=(x,y,s,opacity=1)=>'<g transform="translate('+x+' '+y+')" opacity="'+opacity+'">'+s+'</g>';
const interp=u=>Math.max(0,Math.min(1,u)),ease=x=>1-Math.pow(1-interp(x),3),score=v=>Math.abs(v-.136)<.00001?'0.136':v.toFixed(2);
const steps=[];let duration=0;
function add(r,phase,d){steps.push({r,phase,d,start:duration});duration+=d}
add(0,0,3.6);
for(let r=0;r<6;r++){add(r,1,r<2||r==3?1.6:1.2);add(r,2,r<2?1.6:1.2);add(r,3,r<2?2.8:r==3?2.4:1.8)}
add(6,4,4.6);
function panel(soft,r,phase,sec){
 const {trace:tape,width,first,slots}=soft?data.soft:data.hard;
 const binOf=o=>Math.trunc(o.x/width);
 const col=soft?green:blue,pale=soft?'#e4f6f0':'#eaf0ff',strong=soft?'#bceade':'#c8dafe';
 const row=tape[r],done=!row,init=phase===0,search=phase===2,apply=phase===3&&!done;
 const animate=ease(sec/.65),prog=apply?animate:0,updated=apply&&sec>=.52;
 const chosen=done?-1:row.k,a=items[chosen],nkeep=Math.min(r+Number(updated),tape.length);
 const prev=done?tape.at(-1).after:row.before,now=updated?row.after:prev,remaining=now.filter(v=>v>0).length;
 const scan=(!done&&phase>=2),hitlist=!row?[]:row.hits.map(h=>h[0]),near=j=>scan&&((j-row.lo)&(slots-1))<=row.hi-row.lo;
 const root=$(soft?'soft':'hard');
 const cnt=root.querySelector('.numbers');
 cnt.innerHTML=done?tr('finished',tape.length):
   tr('left')+' <b>'+remaining+'</b> '+tr('kept')+' <b>'+nkeep+'</b>';
 const pattern=soft?'softDot':'hardDot';
 let s='<defs><pattern id="'+pattern+'" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r=".8" fill="'+col+'" opacity=".135"/></pattern></defs>';
 const columns=Math.ceil(585/width),start=42,dx=512/columns,by=87;
 for(let j=first;j<first+columns;j++){
   let q=start+(j-first+.5)*dx,bg=near(j)?strong:soft?'#f1f9f7':'#f1f5fc';
   let hl=near(j)||(!init&&!done&&!updated&&binOf(items[chosen])===j);
   s+=rect(q-dx/2+1,by-2,dx-2,212,bg,6)+rect(q-dx/2+1,by-2,dx-2,212,'url(#'+pattern+')',6);
   if(init)s+=trans(0,0,rect(q-dx/2+1,by-2,dx-2,212,pale,6),interp(2-Math.abs((sec-.055*(j-first)-.25)*4)));
   s+=mid(q,74,String(j),12,hl?col:muted,hl?700:500);
   if(near(j))s+=rect(q-dx/2+1,by-2,dx-2,4,col,2);
 }
 if(scan){
  const slide=search?ease(sec/.78):1;
  const x=start+(row.lo-first)*dx,w=(row.hi-row.lo+1)*dx;
  if(search&&slide<1)s+=line(x+slide*w,by+3,x+slide*w,by+209,col,2.5);
 }
 const coord=o=>[start+(o.x/width-first)*dx,by+o.y];
 const screen=(o,mode)=>{
   let [x,y]=coord(o);
   let keep=mode==='kept',sel=mode==='selected',other=mode==='hit',stroke=keep?col:sel?col:other?orange:soft?'#4d9c91':'#6789ca';
   let extra='stroke="'+stroke+'" stroke-width="'+(sel?4:other?3:2.15)+'" '+(other?'stroke-dasharray="7 4"':'');
   const drawnWidth=o.w*dx/width;
   let u=rect(x-drawnWidth/2,y-o.h/2,drawnWidth,o.h,sel?col:other?'#ed8f33':keep?col:col,5,extra+' fill-opacity="'+(sel?.13:other?.1:keep?.07:.075)+'"');
   const tx=start+dx*(binOf(o)-first+.5)+({A:-19,B:19,C:-19,D:19}[o.id]||0),ty={A:101,B:101,C:282,D:282,E:130,F:117}[o.id];
   if(keep){
     let px=tx,py=ty;
     u+=line(x,y,px,py,stroke,1.25)+dot(x,y,4,stroke)+rect(px-20,py-11,40,22,white,6,'stroke="'+col+'"')+mid(px,py+5,o.id+' ✓',15,col,700);
     return trans(0,0,u,done?1:.76);
   }
   u+=line(x,y,tx,ty,stroke,1.4);
   u+=dot(x,y,5.5,stroke,'stroke="white" stroke-width="1.8"');
   u+=rect(tx-16,ty-12,32,24,stroke,6)+mid(tx,ty+6,o.id,17,white,700);
   if(sel&&phase===1)u+=dot(x,y,8+9*ease(sec/.85),'none','stroke="'+col+'" stroke-width="2.3" opacity="'+(1-.85*ease(sec/.85))+'"');
   if(other&&apply&&!soft){let d=12*animate;u+=line(x-d,y-d,x+d,y+d,red,4)+line(x-d,y+d,x+d,y-d,red,4)}
   return trans(0,0,u,other&&apply&&!soft?1-.9*prog:1);
 };
 for(let j=0;j<nkeep;j++)s+=screen(items[tape[j].k],'kept');
 for(let j=0;j<6;j++){
   if(!prev[j]||(!init&&chosen===j)||hitlist.includes(j)&&scan)continue;
   s+=screen(items[j],'normal');
 }
 if(!init&&!done&&!updated)s+=screen(a,'selected');
 if(scan)for(let j of hitlist)if(j<6&&(!updated||soft))s+=screen(items[j],'hit');
 for(let j=6;j<items.length;j++){
   if(!prev[j])continue;
   const item=items[j],[cx,cy]=coord(item);
   let f=init?ease((sec-.05*(binOf(item)-first))/.78):1;
   let x=cx,y=cy;
   if(init){x=(1-f)*(start+((j-6)%14)*32)+f*cx;y=(1-f)*(by+55+Math.floor((j-6)/14)*45)+f*cy}
   const fade=apply&&hitlist.includes(j)?1-prog:1;
   if(fade>0)s+=dot(x,y,2.8*fade,near(binOf(item))?col:soft?'#629890':'#7a95bd','opacity=".68"');
 }
 for(let j=0;j<6;j++)if(prev[j]&&(!updated||now[j])&&!(init&&sec<.2)){
   const [cx,cy]=coord(items[j]);
   s+=dot(cx,cy,5.1,near(binOf(items[j]))&&hitlist.includes(j)?orange:!init&&j===chosen?col:'#567384','stroke="white" stroke-width="1.4"');
 }
 s+=text(9,328,tr('live'),16,slate,600)+text(9,347,tr('score'),16,slate,600);
 for(const [idx,j] of [0,1,2,5,3,4].entries()){
   const dx=80;
   let q=108+idx*dx,v=now[j],isMax=!done&&!init&&!updated&&j===chosen,change=apply&&hitlist.includes(j);
   if(init&&sec<.35+idx*.17)v=0;
   let val=change&&soft?prev[j]+(row.after[j]-prev[j])*prog:v;
   const fill=isMax?col:change?'#fff0dc':v>0?pale:'#f8fafb',c=isMax?white:change?orange:v?col:'#93a6b1';
   s+=rect(q-dx/2+2,308,dx-4,53,fill,7);
   if(change&&updated&&!soft){s+=mid(q,340,tr('out'),17,red,700);continue}
   if(!val||val<.001){s+=mid(q,340,'—',18,c,600);continue}
   s+=mid(q,327,items[j].id,17,c,650)+mid(q,351,score(val),18,c,700);
 }
 let t1='',t2='';
 if(done){
   t1=tr('emptyQueue',tape.length);
   t2=tr(soft?'bothSurvive':'bothRemoved');
 }else if(init){
   t1=tr('initial',slots,width.toFixed(2));
   t2=tr('labeled');
 }else if(phase===1){
   t1=tr('pick',a.id,score(prev[chosen]));
   t2=tr(soft&&r===3?'beatsF':soft&&r===5?'dScore':r===0?'topA':r===1&&soft?'nextC':'bestBins');
 }else if(search){
   const span=row.hi===row.lo?row.lo:row.lo+'–'+row.hi;
   t1=tr('checks',span,row.compared,remaining-1-row.compared);
   t2=r<2?'IoU('+a.id+', '+items[hitlist[0]].id+') = '+score(row.hits[0][1])+tr('aboveIoU'):
      tr(row.compared?'testOverlap':'emptyWindow');
 }else if(r<2){
   const [j,u]=row.hits[0],id=items[j].id;
   t1=soft?id+' · '+score(prev[j])+' × (1 − '+score(u)+') = '+score(row.after[j]):
      tr('remove14',a.id,id);
   t2=soft?tr('remain14',id):'IoU('+a.id+', '+id+') = '+score(u)+tr('aboveIoU');
 }else{
   t1=tr('keepAt',a.id,score(prev[chosen]),row.after.filter(v=>v>0).length);
   t2=row.compared?tr(soft?'sevenDown':'sevenOut',a.id):tr(r===3?'nextF':'lastD');
 }
 const desc=root.querySelector('.message');
 desc.querySelector('strong').textContent=t1;desc.querySelector('p').textContent=t2;
 root.querySelector('.graph').innerHTML='<svg viewBox="0 48 566 318" role="img" aria-label="'+t1+tr('stop')+t2+'">'+s+'</svg>';
 root.querySelector('.keep div').innerHTML=Array.from({length:6},(_,j)=>{
   if(j>=nkeep)return '<b>–</b>';
   const v=tape[j];
   return '<b class="saved">'+items[v.k].id+'<small>'+score(v.before[v.k])+'</small></b>'
 }).join('');
}
let pos=0,idx=0,stamp=performance.now(),running=false,lastPaint='',zoomed=false;
const actions=['phaseBins','phaseBest','phaseScan','phaseUpdate','phaseResults'];
$('phases').innerHTML=actions.map((n,i)=>'<button data-phase="'+i+'"><i>'+icon(['bins','best','scan','adjust','done'][i],17)+'</i>'+tr(n)+'</button>').join('<em></em>');
const phases=[...$('phases').querySelectorAll('button')];
$('marks').innerHTML=steps.filter(z=>z.phase===1||z.phase===4).map(z=>'<i style="left:'+z.start/duration*100+'%"></i>').join('');
function frame(t){
 idx=steps.findLastIndex(z=>t+1e-6>=z.start);
 const {r,phase,start}=steps[idx],sec=Math.max(0,t-start);
 const key=idx+'-'+Math.floor(Math.min(sec,phase===0?2.1:.9)*22);
 if(lastPaint!==key){
   lastPaint=key;
   $('round').textContent=phase===0?tr('setup'):phase===4?tr('done'):tr('round',r+1);
   phases.forEach((b,i)=>{b.classList.toggle('on',i===phase);b.setAttribute('aria-pressed',i===phase)});
   panel(false,r,phase,sec);panel(true,r,phase,sec);
 }
 $('seek').value=t;
 $('seek').style.setProperty('--progress',t/duration*100+'%');
 $('timer').textContent='00:'+String(Math.floor(t)).padStart(2,'0');
}
function move(x,play=false){
 running=play;pos=Math.min(duration,Math.max(0,x));stamp=performance.now();
 $('play').innerHTML=icon(play?'pause':'play',21);
 $('play').title=play?tr('pause'):tr('play');
 $('play').setAttribute('aria-label',$('play').title);
 frame(pos);
 schedule();
}
function goto(i){const z=steps[Math.max(0,Math.min(steps.length-1,i))];move(z.start+(z.phase===0?2.2:.92))}
phases.forEach((b,i)=>b.onclick=()=>{
 let round=Math.min(steps[idx].r,5);
 goto(i===0?0:i===4?steps.length-1:round*3+i);
});
$('seek').oninput=e=>move(+e.target.value);
$('play').onclick=()=>move(pos>=duration||(!running&&steps[idx].phase===4)?0:pos,!running);
$('prev').onclick=()=>goto(idx-1);
$('next').onclick=()=>goto(idx+1);
$('replay').onclick=()=>move(0,true);
$('expand').onclick=()=>{
 zoomed=!zoomed;document.body.classList.toggle('zoom',zoomed);
 $('stage').classList.toggle('zoom',zoomed);
 $('expand').innerHTML=icon(zoomed?'close':'expand');
 $('expand').title=zoomed?tr('shrink'):tr('enlarge');$('expand').setAttribute('aria-label',$('expand').title);
 if(zoomed)$('player').scrollTop=0;
};
$('help').onclick=()=>{move(pos);$('guide').showModal()};
document.addEventListener('keydown',e=>{
 if($('guide').open)return;
 if(e.key==='Escape'){if(zoomed)$('expand').click();return}
 const target=e.composedPath()[0];
 if(!zoomed && document.activeElement!==host) return;
 if(target.closest('input,select,summary,button,a')||e.ctrlKey||e.metaKey||e.altKey)return;
 const key={' ':'play',ArrowLeft:'prev',ArrowRight:'next'}[e.key];
 if(key){e.preventDefault();$(key).click()}
});
// Offscreen playback should not consume CPU or advance past the first round.
let visible=false, animation=0;
function schedule(){
 if(running && visible && !animation) animation=requestAnimationFrame(tick);
}
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;
 stamp=performance.now();
 schedule();
}).observe(host);
function tick(now){
 animation=0;
 if(!visible || !running) return;
 if(now-stamp>=40){
   pos=(pos+Math.min(180,now-stamp)*Number($('speed').value)/1000)%duration;
   stamp=now;frame(pos);
 }
 schedule();
}
document.addEventListener('language-change',()=>{
 translateLabels(root);
 phases.forEach((button,i)=>button.lastChild.textContent=tr(actions[i]));
 $('expand').title=tr(zoomed?'shrink':'expand');
 $('expand').setAttribute('aria-label',$('expand').title);
 lastPaint='';
 move(pos,running);
});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
move(reduce?6.2:0,!reduce);
})();
