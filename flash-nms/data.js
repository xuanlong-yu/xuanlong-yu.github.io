// Same geometry as flash_grid.hpp for the finite, positive walkthroughs.
function gridPlan(n,E,meanWidth,threshold,peaks,ranked){
    const t=Math.min(1,Math.fround(threshold))-Math.sqrt(2**-23);
    const ratio=(1-t)/t, p=E/n, W=meanWidth*ratio;
    const b=Math.min(W,Math.sqrt(W*p));
    let target=Math.min(n,E/b),S=1;
    if(peaks)target=Math.min(target,Math.sqrt(n*(1+W/b)));
    while(S<target)S*=2;
    return {ratio,W,p,b,S,back:ranked&&!peaks&&W<p};
}
// Build the compact walkthrough from the same 48 boxes on both sides.
// Integer centers and even extents give exact corners for both FP32 and Rect.
const data = (() => {
    const f = Math.fround, threshold = f(.65), floor = f(.01);
    const items = [
        ["E", 100, 112, 88, 82, .55],
        ["A", 250, 80, 98, 88, .95],
        ["B", 264, 80, 98, 88, .80],
        ["C", 511, 140, 108, 84, .86],
        ["D", 523, 140, 108, 84, .68],
        ["F", 379, 100, 86, 88, .17]
    ].map(([id,x,y,w,h,s]) => ({id,x,y,w,h,s:f(s)}));
    for (const a of items.slice()) {
        const offsets = a.id === "B" || a.id === "D" ?
            [[0,7],[0,-7],[-1,-6],[-1,6],[1,4],[1,-4],[0,0]] :
            [[-14,2],[-11,-6],[-9,7],[-6,12],[-5,-12],[-8,1],[-1,7]];
        for (const [dx, dy] of offsets) {
            items.push({...a, id: String(items.length), x: a.x + dx, y: a.y + dy, s: f(.02)});
        }
    }

    function replay(soft) {
        const low=Math.min(...items.map(a=>a.x-a.w/2)), high=Math.max(...items.map(a=>a.x+a.w/2));
        const g=gridPlan(items.length,high-low,items.reduce((v,a)=>v+a.w,0)/items.length,threshold,true,false);
        const width=g.b, first=0;
        const score = items.map(b => b.s);
        const trace = [];
        const slots = Array.from({length: g.S}, () => []);
        items.forEach((b, id) => slots[Math.trunc(b.x / width) & (g.S-1)].push(id));
        while (true) {
            const peaks = slots.map(slot => slot.reduce((best, i) =>
                score[i] > (score[best] || 0) ? i : best, -1));
            const k = peaks.reduce((best, i) => {
                if (i < 0) return best;
                return best < 0 || score[i] > score[best] || (score[i] === score[best] && i < best) ? i : best;
            }, -1);
            if (k === -1) return {width, first, trace, slots:g.S};
            const a = items[k];
            const radius = a.w * g.ratio / 2;
            const lo = Math.trunc((a.x - radius) / width);
            const hi = Math.min(lo + g.S - 1, Math.trunc((a.x + radius) / width));
            const before = score.slice(), hits = [];
            let compared = 0;
            score[k] = 0;
            for (let bin = lo; bin <= hi; ++bin) {
                for (const j of slots[bin & (g.S-1)]) {
                    if (!score[j]) continue;
                    const b = items[j];
                    const w = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2);
                    const h = Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2);
                    const inter = Math.max(0, w) * Math.max(0, h);
                    const iou = inter / (a.w * a.h + b.w * b.h - inter);
                    const overlap = soft ? f(1 - f(1 - iou)) : f(iou);
                    ++compared;
                    if (overlap <= threshold) continue;
                    hits.push([j, overlap]);
                    score[j] = soft ? f(score[j] * f(1 - overlap)) : 0;
                    if (score[j] < floor) score[j] = 0;
                }
            }
            // Put the labeled neighbor first when explaining a score update.
            hits.sort((a,b) => a[0] - b[0]);
            trace.push({k, lo, hi, compared, hits, before, after: score.slice()});
        }
    }
    return {items, hard:replay(false), soft:replay(true)};
})();

// Six ranked boxes with class offsets.
const wideExample = (() => {
    const threshold = Math.fround(0.70);
    const offset = 7680 * 10;
    const boxes = [
        ["A", 32, 0, .96], ["B", 40, 0, .91], ["C", 32, offset, .88],
        ["D", 86, 0, .81], ["E", 38, offset, .75], ["F", 225, 0, .64],
    ].map(([id, x, shift, score]) => ({
        id, x: x + shift, y: 36 + shift, shift, score: Math.fround(score)
    }));
    const grid=gridPlan(boxes.length,offset+96,96,threshold,false,true);
    const accepted = [], slots = new Map(), steps = [];
    function process(box) {
        const cx = box.x + 48;
        const half = 48 * grid.ratio;
        const lo = Math.trunc((cx - half) / grid.b);
        const hi = Math.trunc((cx + half) / grid.b);
        const tests = [];
        const home=Math.trunc(cx/grid.b);
        for (const bin of new Set([home,lo,hi])) {
            for (const other of slots.get(bin & (grid.S-1)) || []) {
                const w = Math.max(0, 96 - Math.abs(box.x - other.x));
                const h = Math.max(0, 96 - Math.abs(box.y - other.y));
                const iou = Math.fround(w * h / (2 * 96 * 96 - w * h));
                tests.push({id: other.id, iou});
                if (iou > threshold) return {box, lo, hi, tests, keep: false};
            }
        }
        const slot = Math.trunc(cx / grid.b) & (grid.S-1);
        if (!slots.has(slot)) slots.set(slot, []);
        slots.get(slot).unshift(box);
        accepted.push(box);
        return {box, lo, hi, tests, keep: true};
    }
    for (const box of boxes) {
        steps.push({...process(box), kept: [...accepted]});
    }
    steps.push({kept:[...accepted]});
    return {boxes, steps, grid};
})();
