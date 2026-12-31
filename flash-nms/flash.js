"use strict";
const $ = id => document.getElementById(id);
const en = new URLSearchParams(location.search).get("lang")!=="zh";
const t = (zh,eng) => en ? eng : zh;
if (!en) {
    document.documentElement.lang="zh-CN";
    document.querySelectorAll("[data-zh]").forEach(node=>node.textContent=node.dataset.zh);
}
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
    $("visit").textContent=slots.size+" / "+g.S+t(" 个槽"," slots");
    let svg='<g transform="translate(16,0)" font-family="inherit" text-anchor="middle">';
    for(let j=0;j*g.b<480;j++){
        const left=j*g.b,w=Math.min(g.b,480-left),active=slots.has(j%g.S);
        svg+='<rect x="'+left+'" y="12" width="'+Math.max(.1,w-1)+'" height="149" fill="'+(active?'#c6dbff':'#e9eff6')+'"/>';
        if(w>=16)svg+='<text x="'+(left+w/2)+'" y="180" font-size="12" fill="#345">'+(j%g.S)+'</text>';
    }
    for(const c of centers)svg+='<circle cx="'+c+'" cy="'+(94+c%34)+'" r="4.8" fill="'+(slots.has(Math.trunc(c/g.b)%g.S)?'#007869':'#96a7be')+'"/>';
    $("geometry").innerHTML=svg+'<rect x="200" y="28" width="80" height="46" rx="4" fill="#2459cc" fill-opacity=".12" stroke="#2459cc"/><text x="240" y="56" fill="#1747ac">A</text><path d="M'+(x-r)+' 79V152h'+2*r+'V79" fill="none" stroke="#2459cc" stroke-width="1.6"/><text x="240" y="216" fill="#234369" font-size="16">W = '+g.W.toFixed(2)+'   ·   p = 40   ·   b = '+g.b.toFixed(2)+'   ·   S = '+g.S+'</text></g>';
    $("gridReadout").textContent=linear?t("正向更新 · 槽内最大值","Forward updates · slot maxima"):g.back?t("反向拒绝 · W < p","Backward rejection · W < p"):t("正向抑制 · W ≥ p","Forward suppression · W ≥ p");
}
$("threshold").oninput=geometry;
let linear=false;
const query=new URLSearchParams(location.search);
const cpu0="EPYC 7543";
const number=n=>Math.round(n).toLocaleString("en-US");
const time=n=>n.toFixed(2);
const names={opencv:"OpenCV",boe:"BOE-NMS",flash:"Flash-NMS","opencv-adapter":"OpenCV *",greedy:"Greedy",
    split:t("显式拆类","Split"),nominal:t("b（默认）","b (default)"),narrow:"b/2",wide:"2b",quarter:"b/4",eighth:"b/8",fewer:"S / 2",more:"2S"};
const label=m=>names[m]||m;
const tasks={
    'u-hard_tag':'NMS-Bench · Hard · Boxes + Class IDs',
    'u-hard_image':'NMS-Bench · Hard · Shifted Boxes',
    'u-hard_class':t('对照 · Hard · Class','Control · Hard · Class'),
    'ovod-tag':'OVOD Bench · Boxes + Class IDs','ovod-image':'OVOD Bench · Shifted Boxes','ovod-class':'OVOD Bench · Class',
    'detector':t('COCO · H2-DETR / YOLO26（K = 300）','COCO · H2-DETR / YOLO26 (K = 300)'),
    'deim-tag':'OV-DEIM · Boxes + Class IDs','deim-image':'OV-DEIM · Shifted Boxes','deim-class':'OV-DEIM · Class',
    other:t('其他应用 · 8 组','Other applications · 8 settings'),
    'a-hard':t('消融 · Hard 网格','Ablation · Hard grid'),
    'ep-filter':t('EPYC · Hard · 分数与桶宽','EPYC · Hard · Score floor and width'),
    'u-ep-filter':t('EPYC · Linear · 分数与桶宽','EPYC · Linear · Score floor and width'),
    'ep-ovod':t('EPYC · OVOD · 候选数与桶宽','EPYC · OVOD · Budget and width'),
    'widths':t('消融 · Hard 桶宽','Ablation · Hard NMS widths'),
    'u-widths':t('消融 · Linear 桶宽','Ablation · Linear widths'),
    'floors':t('消融 · Hard 分数下限','Ablation · Hard NMS score floor'),
    'u-tag':'NMS-Bench · Linear · Boxes + Class IDs','u-image':'NMS-Bench · Linear · Shifted Boxes','u-class':'NMS-Bench · Linear · Class',
};
const inputs={weighted:t('NMS-Bench · 18 组按图加权','NMS-Bench · weighted mean'),
    ovod:t('OVOD Bench · 四组平均','OVOD Bench · four workloads'),
    k5:"YOLOE-v8-S · Top 5,000",k10:"YOLOE-v8-S · Top 10,000",k30:"YOLOE-v8-S · Full",
    y26:"YOLOE-26S",ov:"OV-DEIM-S",v8_cache:"YOLOv8s · unsorted",v8_ranked:"YOLOv8s · ranked",
    LVIS:"LVIS · YOLOE-v8-S · Full",lvis:"LVIS · YOLOE-v8-S · Full",
    face:"RetinaFace · WIDER FACE",dota:"Strip R-CNN · DOTA",
    crops_IOU:"H2-DETR-S · Crops · IoU",crops_IOS:"H2-DETR-S · Crops · IoS",
    crops_full_IOU:"H2-DETR-S · Crops + whole · IoU",crops_full_IOS:"H2-DETR-S · Crops + whole · IoS",
    fcos_IOU:"FCOS · VisDrone · IoU",fcos_IOS:"FCOS · VisDrone · IoS"};
function nameOf(tag){
    if(inputs[tag])return inputs[tag];
    if(tag.startsWith('sweep_')){
        const [,kind,layout]=tag.split('_');
        const group=inputs[kind]|| (kind==='OVOD'?'OVOD Bench':kind==='NMS'?'NMS-Bench':
          (kind==='0'?t('不额外过滤','No extra filter'):t('分数 ≥ ','Score ≥ ')+kind));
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
    $('scope').textContent=tag?t('原始坐标加逐行标签。Direct 不拆类，其他实现按各自接口计时。','Raw coordinates with one label per row. Direct avoids partitioning.'):
        layout.value==='image'?t('整图一次调用，坐标已偏移。','One call on shifted coordinates.'):
        t('偏移坐标，计入拆类与合并。','Shifted coordinates, including partitioning and merging.');
    $('lead').textContent=t('在 CPU 上用中心桶查找重叠框。'+(linear?'Linear Soft-NMS 每次降分只更新受影响的桶。':'标准 Hard NMS 可以直接传类别 ID，无需偏移坐标或拆类合并。'),
        'Find overlapping boxes with horizontal center bins on the CPU. '+(linear?'Linear Soft-NMS refreshes only the bins affected by score decay.':'Pass class IDs directly for standard hard NMS without shifting coordinates or merging class outputs.'));
    $('kept').textContent=number(dataset.weighted.kept);
    $('bars').innerHTML=Object.keys(v).map(m=>'<div class="measure '+(m==='opencv'?'cv':m==='direct'?'flash':m)+'"><div>'+names[m]+'<b>'+(metric==='f'?number:time)(v[m])+'</b></div><div class="track"><div style="width:'+(v[m]/max*100)+'%"></div></div></div>').join('');
    const focus=v.direct??v.flash;
    $('shared').textContent=duration?Object.keys(v).filter(k=>!['direct','flash'].includes(k)).map(k=>names[k]+' / Flash '+(v[k]/focus).toFixed(2)+'×').join(' · '):
        metric==='heap'?t('独立回放，统计每图 C++ 堆分配峰值的均值。','Mean per-image peak C++ allocation in a separate replay.'):t('独立回放估算，越低越好。','Separate arithmetic replay. Lower is better.');
}
$('layout').onchange=$('metric').onchange=$('example').onchange=hero;
function classExample(){
    const same=$('sameClass').checked;
    $('idOrder').textContent=same?(linear?'A → C → D → B':'A → C → D'):'A → B → C → D';
    $('idApi').textContent=linear?'flash::batched_linear(…)':'flash::batched_nms(rows, labels, 0.7f)';
    $('idReason').textContent=same&&linear?t('B 从 0.88 降到 0.176，最后选中。','B falls from 0.88 to 0.176 and is selected last.'):same?t('A 与 B 同类且重叠超过阈值，移除 B。','A and B share a class. Their IoU exceeds the threshold, so A suppresses B.'):
        t('类别不同，跳过这对框的 IoU 计算。','Different labels skip this IoU test. Both boxes survive.');
}
$('sameClass').onchange=classExample;
classExample();
function grid(target,heads,rows){
    $(target).innerHTML='<table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
        rows.map(r=>'<tr>'+r.map((v,i)=>i?'<td data-label="'+heads[i]+'">'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table>';
}
const contexts={
    'class-ids':t("* OpenCV 贪心循环使用标准 IoU 回调。两种基线都计入按类划分、打包和恢复全局顺序。Direct IDs 输出与基线相同。偏移坐标的参考结果单独报告。","* OpenCV’s greedy loop uses a standard-IoU callback. Both baselines include splitting, packing and merging. Direct IDs returns the same ordered indices. Offset references are evaluated separately."),
    hard:t("整图使用偏移后的 FP64 框，遵循 OpenCV Rect2d 舍入规则。","One call on shifted FP64 boxes with OpenCV Rect2d overlap rounding."),
    linear:t("整数框，分数下限 0.08。计时包含筛选及 OpenCV 的打包与索引还原。","Integer boxes, score floor 0.08. Includes filtering, OpenCV packing and index restoration."),
    other:t("* OpenCV 4.5.4 贪心循环使用任务专用重叠函数。输入已分组并排序，按原图计时。","* OpenCV 4.5.4 greedy loop with a task-specific overlap callback. Groups arrive sorted. Times are per original image."),
    detector:t("从缓存的 COCO 预测开始，包含有效性检查和输出掩码。与论文准确率评估同步的计时另列。","Cached COCO predictions, including validity checks and output masks. This timing run is independent of the timing during AP evaluation."),
    'c-prefiltered':t("计时前统一筛选分数，并与完整输入结果逐一核对。","Score filtering occurs before timing. Outputs are checked against full inputs.")};
function note(k,tag){
    if(k==='other'){
        const data=tag.startsWith('crops')?t('VisDrone 验证集。H2-DETR-S 仅用整图时为 30.27 AP。','VisDrone val. H2-DETR-S scores 30.27 AP on whole images alone.'):
            tag.startsWith('fcos')?'VisDrone test-dev. ':tag==='face'?'WIDER FACE (Hard). ':'DOTA-v1.0 test. ';
        return data+' '+contexts.other;
    }
    if(k.endsWith('ep-filter'))return t('IoU 阈值为 0.70。计时前按分数过滤。Linear Soft-NMS 在分数衰减后也应用同一下限。延迟按图加权，mAP 为 18 组等权平均。','IoU 0.70. Filter before timing. Linear Soft-NMS reapplies the floor after decay. Latency weights images equally and mAP weights all 18 workloads equally.');
    if(k==='ep-ovod')return t('LVIS minival 上的硬 NMS。表中仅计 NMS。','Hard NMS on LVIS minival. The table times NMS alone.')+
        (metrics[k][tag].total?t(' 含候选筛选、布局转换和索引还原的耗时（μs/图） ',' Including selection, layout preparation and index mapping (μs/image) ')+
        Object.entries(metrics[k][tag].total).map(([key,v])=>label(key)+' '+time(v)).join(' · '):t(' YOLOE-26S 的 IoU 阈值为 0.85。偏移布局计入有效性检查，显式 ID 布局在计时前检查。',' YOLOE-26S uses IoU 0.85. The shifted path includes validity checks. The explicit-ID path receives valid rows.'));
    if(k==='floors')return t('硬 NMS，仅在计时前筛选得分。每档阈值内比较桶宽，IoU 阈值固定为 0.70。0.08 下，COCO / Open Images 的平均 mAP 分别降低 1.29 / 3.22 点。','Hard NMS at IoU 0.70. Filter scores before timing and compare widths within each score floor. At 0.08, mean post-NMS mAP drops by 1.29 points on COCO and 3.22 points on Open Images.');
    if(k.endsWith('widths'))return t('b 由均匀间距估计。固定槽数和搜索策略，轮换四种宽度，取四轮延迟中位数。','The uniform model gives b. We rotate four widths with fixed slots and search policy, then take median latency over four passes.');
    if(k==='a-hard')return t('b 为几何默认值，单独改变桶宽或槽数。','The geometric default is b. Only one of width or slot count changes at a time.');
    if(contexts[k])return contexts[k];
    if(k.startsWith('ovod-')||k.startsWith('deim-')){
        const info=k.startsWith('deim-')?t('OV-DEIM-S 不计入 OVOD Bench。未做 NMS 时 Fixed AP 为 29.620，两种输入在 IoU 阈值 0.85 下均为 29.937。','OV-DEIM-S is separate from OVOD Bench. Fixed AP rises from 29.620 without NMS to 29.937 with either layout at IoU threshold 0.85.'):
            t('LVIS minival，OVOD Bench 对 YOLOE-v8-S 的三档候选数和 YOLOE-26S 等权平均。','LVIS minival. OVOD Bench weights three YOLOE-v8-S budgets and YOLOE-26S equally.');
        const ap=k==='ovod-class'||!k.startsWith('ovod-')?'':tag==='y26'?
            t('YOLOE-26S 无需 NMS 即可输出检测框。加入 IoU 阈值为 0.85 的硬 NMS 后，两种输入的 Fixed AP 均从 20.719 提升到 22.266。','For NMS-free YOLOE-26S, adding hard NMS at IoU 0.85 raises Fixed AP from 20.719 to 22.266 in both layouts.'):
            t('YOLOE-v8-S 在 NMS 前只保留得分最高的 5,000 个框时，两种输入的 Fixed AP 都仅比完整输入低约 0.012 点。','For YOLOE-v8-S, keeping the top 5,000 boxes before NMS costs only 0.012 Fixed AP points in either layout compared with the full input.');
        return info+' '+ap+' '+(k.endsWith('tag')?contexts['class-ids']:k.endsWith('image')?
            t('按类别偏移坐标。','Coordinates are shifted by class.'):t('Class 计入分组。','Class includes grouping.'));
    }
    if(k==='u-hard_tag')return contexts['class-ids'];
    if(k==='u-hard_image')return contexts.hard;
    if(k.endsWith('class'))return t('分组对照，保留偏移坐标并计入拆分和合并。','Grouped control on shifted boxes, including splitting and merging.');
    if(k==='a-hard'||k==='u-grid')return t('每次只改变桶宽 b 或槽数 S。','Only the bin width b or slot count S changes.');
    if(k.endsWith('filtered'))return contexts['c-prefiltered'];
    if(k.includes('tag'))return t('逐行传入类别 ID，Flash 直接查同类，Split 按类调用 Flash 再合并。','Flash reads each class ID directly. Split calls Flash per class and merges the outputs.');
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
    const stats=[number(d.n)+t(' 张图',' images')];
    if(d.rows!=null)stats.push((d.rows/d.n).toFixed(1)+t(' 个候选/图',' candidates/image'));
    if(d.kept!=null)stats.push(number(d.kept)+t(' 保留',' kept'));
    if(d.map!=null)stats.push((tag==='face'?'Hard AP ':k.endsWith('ep-filter')?'mAP ':'AP ')+d.map.toFixed(3));
    if(d.app)stats.push('AP '+d.app);
    if(d.fixed!=null)stats.push('Fixed AP '+d.fixed.toFixed(3));
    $('stats').textContent=stats.join('   ·   ');
    const max=Math.max(...Object.values(costs)),maxF=Math.max(...Object.values(d.f));
    const meter=(v,m,formatted)=>'<div class="meter"><span>'+formatted+'</span><i style="width:'+v/m*100+'%"></i></div>';
    grid('ranking',[t('方法','Method'),t('延迟 · μs/图','Latency · μs/image'),t('估算 FLOPs/图','Est. FLOPs/image'),...(heap?[t('平均堆峰值 · KiB','Mean peak heap · KiB')]:[]),...(p95?['P95 · μs']:[])],
        methods.map(m=>[label(m,k),meter(costs[m],max,time(costs[m])),meter(d.f[m],maxF,number(d.f[m])), ...(heap?[heap[m]!=null?time(heap[m]):'—']:[]),...(p95?[time(p95[m])]:[])]));
    const change=(base,candidate)=>{
        const pct=100*(costs[candidate]/costs[base]-1);
        return label(candidate,k)+' / '+label(base,k)+'   '+(pct>=0?'+':'−')+Math.abs(pct).toFixed(1)+'%';
    };
    const candidate=costs.flash!=null?'flash':costs.direct!=null?'direct':costs.candidate!=null?'candidate':costs.nominal!=null?'nominal':'adaptive';
    const matched=costs.wide!=null&&costs.quarter!=null;
    const bases=matched?['narrow','quarter','wide']:costs.eighth!=null?['narrow','quarter','eighth']:costs.opencv!=null?['opencv','boe']:costs.split!=null?['split']:methods.filter(m=>m!==candidate).slice(-2);
    $('finding').textContent=t('相对延迟变化  ','Latency change   ')+bases.map(base=>matched||costs.eighth!=null?change(candidate,base):change(base,candidate)).join('   ·   ');
    $('context').textContent=note(k,tag)+(heap?t(' 内存为 EPYC 独立测量的单图 C++ 堆分配峰值均值，含新分配的输出，不含输入缓存。',' EPYC mean per-image peak of live C++ heap allocations, including new outputs and excluding preloaded inputs.'): '');
    const series=(key,r)=>[key,...methods.map(m=>r?.[m]!=null?time(r[m]):'—')];
    grid('compare',['CPU',...methods.map(m=>label(m,k))],Object.entries(d.t).map(([c,r])=>series(c,r)));
    const columns=[...new Set(Object.values(items).flatMap(entry=>Object.keys(entry.f)))];
    grid('allinputs',[t('输入','Input'),...columns.map(m=>label(m,k))],order(items).map(tag=>[nameOf(tag),...columns.map(m=>items[tag].t[cpu]?.[m]!=null?time(items[tag].t[cpu][m]):'—')]));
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
options('experiment',Object.keys(tasks).filter(k=>Object.hasOwn(metrics,k)),k=>tasks[k]);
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
$('lang').onclick=()=>{
    const url=view();url.hash=location.hash;
    if(en)url.searchParams.set('lang','zh');else url.searchParams.delete('lang');
    for(const key of ['demo','candidate'])url.searchParams.delete(key);
    if(!$('wideDemo').hidden){
        url.searchParams.set('demo','wide');
        url.searchParams.set('candidate',$('wideSteps').querySelector('[aria-pressed="true"]').dataset.key);
    }
    for(const id of ['demo','algorithm','cpu','protocol']){
        const r=$(id).getBoundingClientRect();
        if(r.top<innerHeight*.5&&r.bottom>innerHeight*.5)url.hash=id;
    }
    location.href=url.href;
};

if(location.hash==='#widths') document.getElementById('widths').open=true;

// Table 4(a) uses the matched EPYC timings. Changing layout leaves panel (b) fixed.
function drawWidthEffect() {
    const layout = $('widthLayout').value;
    const rows = [];
    const noFilter = t('无', 'None');
    for (const [experiment, name] of [['ep-filter', 'Hard NMS'], ['u-ep-filter', 'Linear Soft-NMS']]) {
        for (const floor of ['0', '0.005', '0.01']) {
            rows.push([name, floor === '0' ? noFilter : floor, metrics[experiment]['sweep_'+floor+'_'+layout]]);
        }
    }
    for (const [key, budget] of [['k30', t('全部', 'Full')], ['k10', '10k'], ['k5', '5k'], ['y26', '1k']]) {
        const model = key === 'y26' ? 'YOLOE-26S' : 'YOLOE-v8-S';
        rows.push([model, budget, metrics['ep-ovod']['sweep_'+key+'_'+layout]]);
    }
    grid('widthEffect', [t('规则 / 模型','Rule / model'), t('阈值 / K','Floor / K'), 'AP', 'b (µs)', 'b/2', 'b/4', '2b'],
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
        [t('NMS-Bench · Hard，无过滤','NMS-Bench · Hard, no filter'), 'widths', 'NMS', 'u-hard_', 'weighted'],
        ['OVOD Bench · Hard', 'widths', 'OVOD', 'ovod-', 'ovod'],
        ['NMS-Bench · Linear, 0.08', 'u-widths', 'NMS', 'u-', 'weighted']
    ];
    grid('widthSpeedups', [t('基准测试','Benchmark'), 'b', 'b/2'], studies.map(([task, study, dataset, base, input]) => {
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
