"use strict";
const $ = id => document.getElementById(id);
function selectButton(id,key){
    $(id).querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.key===key)));
}
function geometry(){
    const t0=Number($("threshold").value)/100, width=80, x=240;
    const centers=[40,69,90,142,177,211,240,249,273,336,384,440];
    const g=gridPlan(12,480,width,t0,linear,true);
    const r=g.W/2,lo=Math.trunc((x-r)/g.b),hi=Math.trunc((x+r)/g.b);
    const slots=new Set(Array.from({length:hi-lo+1},(_,i)=>(lo+i)%g.S));
    $("thresholdVal").value=t0.toFixed(2);
    $("visit").textContent=slots.size+" / "+g.S+tr('slots');
    let svg='<g transform="translate(16,0)" font-family="inherit" text-anchor="middle">';
    for(let j=0;j*g.b<480;j++){
        const left=j*g.b,w=Math.min(g.b,480-left),active=slots.has(j%g.S);
        svg+='<rect x="'+left+'" y="12" width="'+Math.max(.1,w-1)+'" height="149" fill="'+(active?'#c6dbff':'#e9eff6')+'"/>';
        if(w>=16)svg+='<text x="'+(left+w/2)+'" y="180" font-size="12" fill="#345">'+(j%g.S)+'</text>';
    }
    for(const c of centers)svg+='<circle cx="'+c+'" cy="'+(94+c%34)+'" r="4.8" fill="'+(slots.has(Math.trunc(c/g.b)%g.S)?'#007869':'#96a7be')+'"/>';
    $("geometry").innerHTML=svg+'<rect x="200" y="28" width="80" height="46" rx="4" fill="#2459cc" fill-opacity=".12" stroke="#2459cc"/><text x="240" y="56" fill="#1747ac">A</text><path d="M'+(x-r)+' 79V152h'+2*r+'V79" fill="none" stroke="#2459cc" stroke-width="1.6"/><text x="240" y="216" fill="#234369" font-size="16">W = '+g.W.toFixed(2)+'   ·   p = 40   ·   b = '+g.b.toFixed(2)+'   ·   S = '+g.S+'</text></g>';
    $("gridReadout").textContent=linear?tr('forwardUpdate'):g.back?tr('backward'):tr('forward');
}
$("threshold").oninput=geometry;
let linear=false;
const query=new URLSearchParams(location.search);
const cpu0="EPYC 7543";
const number=n=>Math.round(n).toLocaleString("en-US");
const time=n=>n.toFixed(2);
let names, inputs, tasks, contexts;
function localizeResults(){
    names={opencv:"OpenCV",boe:"BOE-NMS",flash:"Flash-NMS","opencv-adapter":"OpenCV *",greedy:"Greedy",
        split:tr('split'),nominal:tr('defaultWidth'),narrow:"b/2",wide:"2b",quarter:"b/4",eighth:"b/8",fewer:"S / 2",more:"2S"};
    inputs={weighted:tr('weighted'),
        ovod:tr('ovod'),
        k5:"YOLOE-v8-S · Top 5,000",k10:"YOLOE-v8-S · Top 10,000",k30:"YOLOE-v8-S · "+tr('full'),
        y26:"YOLOE-26S",ov:"OV-DEIM-S",v8_cache:"YOLOv8s · "+tr('unsorted'),v8_ranked:"YOLOv8s · "+tr('ranked'),
        LVIS:"LVIS · YOLOE-v8-S · "+tr('full'),lvis:"LVIS · YOLOE-v8-S · "+tr('full'),
        face:"RetinaFace · WIDER FACE",dota:"Strip R-CNN · DOTA",
        crops_IOU:"H2-DETR-S · "+tr('crops')+" · IoU",crops_IOS:"H2-DETR-S · "+tr('crops')+" · IoS",
        crops_full_IOU:"H2-DETR-S · "+tr('whole')+" · IoU",crops_full_IOS:"H2-DETR-S · "+tr('whole')+" · IoS",
        fcos_IOU:"FCOS · VisDrone · IoU",fcos_IOS:"FCOS · VisDrone · IoS"};
    tasks={
        'u-hard_tag':'NMS-Bench · Hard · Boxes + Class IDs',
        'u-hard_image':'NMS-Bench · Hard · Shifted Boxes',
        'u-hard_class':tr('control'),
        'ovod-tag':'OVOD Bench · Boxes + Class IDs','ovod-image':'OVOD Bench · Shifted Boxes','ovod-class':'OVOD Bench · Class',
        'detector':tr('detectors'),
        'deim-tag':'OV-DEIM · Boxes + Class IDs','deim-image':'OV-DEIM · Shifted Boxes','deim-class':'OV-DEIM · Class',
        other:tr('other'),
        'a-hard':tr('hardGrid'),
        'ep-filter':tr('hardFloor'),
        'u-ep-filter':tr('linearFloor'),
        'ep-ovod':tr('ovodWidth'),
        'widths':tr('hardWidths'),
        'u-widths':tr('softWidths'),
        'floors':tr('scoreFloor'),
        'u-tag':'NMS-Bench · Linear · Boxes + Class IDs','u-image':'NMS-Bench · Linear · Shifted Boxes','u-class':'NMS-Bench · Linear · Class',
    };
    contexts={
        'class-ids':tr('classContext'),
        hard:tr('hardContext'),
        linear:tr('linearContext'),
        other:tr('otherContext'),
        detector:tr('detectorContext'),
        'c-prefiltered':tr('prefiltered')};
}
localizeResults();
const label=m=>names[m]||m;
function nameOf(tag){
    if(inputs[tag])return inputs[tag];
    if(tag.startsWith('sweep_')){
        const [,kind,layout]=tag.split('_');
        const group=inputs[kind]|| (kind==='OVOD'?'OVOD Bench':kind==='NMS'?'NMS-Bench':
          (kind==='0'?tr('unfiltered'):tr('scoreAtLeast')+kind));
        return group+' · '+(layout==='image'?'Shifted Boxes':'Boxes + Class IDs');
    }
    if(tag.startsWith('cocoh2'))return 'H2-DETR-'+tag[6].toUpperCase()+' · '+(tag.split('_q')[1]||300);
    if(tag.startsWith('coco26'))return 'YOLO26'+tag[6]+' · '+(tag.split('_k')[1]||300);
    return tag.replace('coco_','COCO · ').replace('open-images_','Open Images · ').replace('· v','· YOLOv');
}
function options(id,keys,fn,value){
    const el=$(id);
    el.replaceChildren(...keys.map(k=>new Option(fn(k),k)));
    if(keys.includes(value))el.value=value;
}
const order=items=>Object.keys(items).sort((a,b)=>['weighted','ovod'].includes(a)?-1:['weighted','ovod'].includes(b)?1:0);
options('example',order(metrics['u-hard_image']),nameOf,'weighted');
function hero(){
    const layout=$('layout'),tag=layout.value==='tag';
    const rule=linear?(tag?'u-tag':layout.value==='group'?'u-class':'u-image'):(tag?'u-hard_tag':layout.value==='group'?'u-hard_class':'u-hard_image');
    const dataset=metrics[rule], d=dataset[$('example').value];
    const metric=$('metric').value,duration=metric==='t',x=duration?d.t[cpu0]:d[metric];
    const v={opencv:x.opencv,boe:x.boe,flash:x.flash};
    const max=Math.max(...Object.values(v));
    $('scope').textContent=tag?tr('raw'):
        layout.value==='image'?tr('shift'):
        tr('group');
    $('lead').textContent=tr(linear?'leadSoft':'leadHard');
    $('kept').textContent=number(dataset.weighted.kept);
    $('bars').innerHTML=Object.keys(v).map(m=>'<div class="measure '+(m==='opencv'?'cv':m==='direct'?'flash':m)+'"><div>'+names[m]+'<b>'+(metric==='f'?number:time)(v[m])+'</b></div><div class="track"><div style="width:'+(v[m]/max*100)+'%"></div></div></div>').join('');
    const focus=v.direct??v.flash;
    $('shared').textContent=duration?Object.keys(v).filter(k=>!['direct','flash'].includes(k)).map(k=>names[k]+' / Flash '+(v[k]/focus).toFixed(2)+'×').join(' · '):
        metric==='heap'?tr('heapReplay'):tr('flopReplay');
}
$('layout').onchange=$('metric').onchange=$('example').onchange=hero;
function classExample(){
    const same=$('sameClass').checked;
    $('idOrder').textContent=same?(linear?'A → C → D → B':'A → C → D'):'A → B → C → D';
    $('idApi').textContent=linear?'flash::batched_linear(…)':'flash::batched_nms(rows, labels, 0.7f)';
    $('idReason').textContent=same&&linear?tr('decayB'):same?tr('dropB'):
        tr('skipIoU');
}
$('sameClass').onchange=classExample;
classExample();
function grid(target,heads,rows){
    $(target).innerHTML='<table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
        rows.map(r=>'<tr>'+r.map((v,i)=>i?'<td data-label="'+heads[i]+'">'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table>';
}
function note(k,tag){
    if(k==='other'){
        const data=tag.startsWith('crops')?tr('visDrone'):
            tag.startsWith('fcos')?'VisDrone test-dev. ':tag==='face'?'WIDER FACE (Hard). ':'DOTA-v1.0 test. ';
        return data+' '+contexts.other;
    }
    if(k.endsWith('ep-filter'))return tr('filterContext');
    if(k==='ep-ovod')return tr('lvis')+
        (metrics[k][tag].total?tr('total')+
        Object.entries(metrics[k][tag].total).map(([key,v])=>label(key)+' '+time(v)).join(' · '):tr('validity'));
    if(k==='floors')return tr('floorContext');
    if(k.endsWith('widths'))return tr('widthContext');
    if(k==='a-hard')return tr('gridContext');
    if(contexts[k])return contexts[k];
    if(k.startsWith('ovod-')||k.startsWith('deim-')){
        const info=k.startsWith('deim-')?tr('deimContext'):
            tr('ovodContext');
        const ap=k==='ovod-class'||!k.startsWith('ovod-')?'':tag==='y26'?
            tr('yolo26'):
            tr('yolo8');
        return info+' '+ap+' '+(k.endsWith('tag')?contexts['class-ids']:k.endsWith('image')?
            tr('shifted'):tr('includesGrouping'));
    }
    if(k==='u-hard_tag')return contexts['class-ids'];
    if(k==='u-hard_image')return contexts.hard;
    if(k.endsWith('class'))return tr('grouped');
    if(k==='a-hard'||k==='u-grid')return tr('oneChange');
    if(k.endsWith('filtered'))return contexts['c-prefiltered'];
    if(k.includes('tag'))return tr('direct');
    return contexts.linear;
}
function view(){
    const url=new URL(location.href);
    for(const id of ['experiment','workload','processor'])url.searchParams.set(id,$(id).value);
    url.searchParams.set('mode',linear?'linear':'hard');
    url.hash='cpu';
    return url;
}
function draw(){
    const k=$('experiment').value,items=metrics[k],tag=$('workload').value,d=items[tag],cpu=$('processor').value;
    const costs=d.t[cpu],p95=d.tail?.[cpu],heap=cpu===cpu0&&d.heap;
    const methods=Object.keys(costs).sort((a,b)=>costs[a]-costs[b]);
    const stats=[number(d.n)+tr('images')];
    if(d.rows!=null)stats.push((d.rows/d.n).toFixed(1)+tr('candidates'));
    if(d.kept!=null)stats.push(number(d.kept)+tr('retained'));
    if(d.map!=null)stats.push((tag==='face'?'Hard AP ':k.endsWith('ep-filter')?'mAP ':'AP ')+d.map.toFixed(3));
    if(d.app)stats.push('AP '+d.app);
    if(d.fixed!=null)stats.push('Fixed AP '+d.fixed.toFixed(3));
    $('stats').textContent=stats.join('   ·   ');
    const max=Math.max(...Object.values(costs)),maxF=Math.max(...Object.values(d.f));
    const meter=(v,m,formatted)=>'<div class="meter"><span>'+formatted+'</span><i style="width:'+v/m*100+'%"></i></div>';
    grid('ranking',[tr('methodColumn'),tr('latency'),tr('flops'),...(heap?[tr('heap')]:[]),...(p95?['P95 · μs']:[])],
        methods.map(m=>[label(m,k),meter(costs[m],max,time(costs[m])),meter(d.f[m],maxF,number(d.f[m])), ...(heap?[heap[m]!=null?time(heap[m]):'—']:[]),...(p95?[time(p95[m])]:[])]));
    const change=(base,candidate)=>{
        const pct=100*(costs[candidate]/costs[base]-1);
        return label(candidate,k)+' / '+label(base,k)+'   '+(pct>=0?'+':'−')+Math.abs(pct).toFixed(1)+'%';
    };
    const candidate=costs.flash!=null?'flash':costs.direct!=null?'direct':costs.candidate!=null?'candidate':costs.nominal!=null?'nominal':'adaptive';
    const matched=costs.wide!=null&&costs.quarter!=null;
    const bases=matched?['narrow','quarter','wide']:costs.eighth!=null?['narrow','quarter','eighth']:costs.opencv!=null?['opencv','boe']:costs.split!=null?['split']:methods.filter(m=>m!==candidate).slice(-2);
    $('finding').textContent=tr('change')+bases.map(base=>matched||costs.eighth!=null?change(candidate,base):change(base,candidate)).join('   ·   ');
    $('context').textContent=note(k,tag)+(heap?tr('memory'): '');
    const series=(key,r)=>[key,...methods.map(m=>r?.[m]!=null?time(r[m]):'—')];
    grid('compare',['CPU',...methods.map(m=>label(m,k))],Object.entries(d.t).map(([c,r])=>series(c,r)));
    const columns=[...new Set(Object.values(items).flatMap(entry=>Object.keys(entry.f)))];
    grid('allinputs',[tr('input'),...columns.map(m=>label(m,k))],order(items).map(tag=>[nameOf(tag),...columns.map(m=>items[tag].t[cpu]?.[m]!=null?time(items[tag].t[cpu][m]):'—')]));
    const file=k==='ep-ovod'?'ovod-width':k.endsWith('ep-filter')?'threshold-width':k.endsWith('widths')?'widths':k==='floors'?'score-floor':k==='a-hard'?'ablation':'summary';
    $('csv').href='results/fixed/'+file+'.csv';
    $('permalink').href=view().href;
}
function setWorkload(cpu){
    const d=metrics[$('experiment').value][$('workload').value];
    options('processor',Object.keys(d.t),c=>c,cpu||$('processor').value);
    draw();
}
function selectTask(key,tag,cpu){
    $('experiment').value=key;
    const soft=key.startsWith("u-")&&!key.startsWith("u-hard");
    if(soft!==linear)mode(soft?'linear':'hard');
    options('workload',order(metrics[key]),nameOf,tag||$('workload').value);
    setWorkload(cpu);
}
function mode(key){
    linear=key==='linear';
    const layout=$('layout');
    classExample();
    layout.value='tag';
    document.body.classList.toggle('linear',linear);
    selectButton('mode',key);
    $('lead').setAttribute('aria-label',linear?'Linear Soft-NMS':'Hard NMS');
    hero();geometry();
    document.dispatchEvent(new Event('algorithm-change'));
}
function experimentOptions(){
    options('experiment',Object.keys(tasks).filter(k=>Object.hasOwn(metrics,k)),k=>tasks[k],$('experiment').value);
}
experimentOptions();
$('processor').onchange=draw;
$('experiment').onchange=()=>selectTask($('experiment').value);
$('workload').onchange=()=>setWorkload();
$('mode').querySelectorAll('button').forEach(b=>b.onclick=()=>{
    mode(b.dataset.key); selectTask(linear?'u-tag':'u-hard_tag');
});
mode(query.get('mode')==='linear'?'linear':'hard');
const alias={'class-ids':'u-hard_tag',hard:'u-hard_image','hard-group':'u-hard_class',linear:'u-image','linear-group':'u-class',image:'ovod-image',group:'ovod-class'};
const initial=location.hash==='#yoloe'?'ovod-image':linear?'u-tag':location.hash==='#official'?'u-hard_image':'u-hard_tag';
const wanted=query.get('experiment'),experiment=Object.hasOwn(alias,wanted)?alias[wanted]:wanted;
selectTask(Object.hasOwn(metrics,experiment)?experiment:initial,query.get('workload'),query.get('processor')||query.get('cpu'));
if(['#official','#yoloe'].includes(location.hash))$('cpu').scrollIntoView();
document.addEventListener('language-change',()=>{
    localizeResults();
    experimentOptions();
    options('example',order(metrics['u-hard_image']),nameOf,$('example').value);
    options('workload',order(metrics[$('experiment').value]),nameOf,$('workload').value);
    hero();
    geometry();
    classExample();
    draw();
    drawWidthEffect();
    drawWidthSpeedups();
});

if(location.hash==='#widths') document.getElementById('widths').open=true;

// Table 4(a) uses the matched EPYC timings. Changing layout leaves panel (b) fixed.
function drawWidthEffect() {
    const layout = $('widthLayout').value;
    const rows = [];
    const noFilter = tr('none');
    for (const [experiment, name] of [['ep-filter', 'Hard NMS'], ['u-ep-filter', 'Linear Soft-NMS']]) {
        for (const floor of ['0', '0.005', '0.01']) {
            rows.push([name, floor === '0' ? noFilter : floor, metrics[experiment]['sweep_'+floor+'_'+layout]]);
        }
    }
    for (const [key, budget] of [['k30', tr('full')], ['k10', '10k'], ['k5', '5k'], ['y26', '1k']]) {
        const model = key === 'y26' ? 'YOLOE-26S' : 'YOLOE-v8-S';
        rows.push([model, budget, metrics['ep-ovod']['sweep_'+key+'_'+layout]]);
    }
    grid('widthEffect', [tr('rule'), tr('floor'), 'AP', 'b (µs)', 'b/2', 'b/4', '2b'],
        rows.map(([name, setting, data]) => {
            const {nominal, narrow, quarter, wide} = data.t[cpu0];
            const values = [nominal, narrow, quarter, wide];
            const cells = values.map((v, i) => {
                const delta = 100 * (v / nominal - 1);
                const display = i === 0 ? v.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})
                    : (delta < 0 ? '−' : '+') + Math.abs(delta).toFixed(1) + '%';
                return v === Math.min(...values) ? '<strong>'+display+'</strong>' : display;
            });
            const ap = (name === 'YOLOE-26S' ? '20.719 → ' : '') + (data.map ?? data.fixed).toFixed(3);
            return [name, setting, ap, ...cells];
        }));
}

function drawWidthSpeedups() {
    const studies = [
        [tr('noHardFilter'), 'widths', 'NMS', 'u-hard_', 'weighted'],
        ['OVOD Bench · Hard', 'widths', 'OVOD', 'ovod-', 'ovod'],
        ['NMS-Bench · Linear, 0.08', 'u-widths', 'NMS', 'u-', 'weighted']
    ];
    grid('widthSpeedups', [tr('benchmark'), 'b', 'b/2'], studies.map(([task, study, dataset, base, input]) => {
        const comparisons = ['image', 'tag'].flatMap(layout => {
            const sweep = metrics[study]['sweep_'+dataset+'_'+layout].t;
            const baselines = metrics[base+layout][input].t;
            return Object.entries(sweep).map(([cpu, times]) => {
                const {opencv, boe} = baselines[cpu];
                return {times, reference: Math.min(opencv, boe)};
            });
        });
        const ranges = ['nominal', 'narrow'].map(key => {
            const ratios = comparisons.map(({times, reference}) => reference / times[key]);
            return Math.min(...ratios).toFixed(2) + '–' + Math.max(...ratios).toFixed(2) + '×';
        });
        return [task, ...ranges];
    }));
}

$('widthLayout').onchange = drawWidthEffect;
drawWidthEffect();
drawWidthSpeedups();
