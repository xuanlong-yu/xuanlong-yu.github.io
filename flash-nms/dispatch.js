// Play through the kept-box decisions alongside the compact comparison.
(() => {
    const {steps, grid} = wideExample;
    // Render two local coordinate ranges with an explicit axis break.
    function plot(state) {
        const {box, lo, hi, kept, keep} = state;
        let svg = '<svg viewBox="0 0 720 280" role="img" aria-labelledby="wideTitle wideMessage">';
        for (const [shift,x,n] of [[0,18,9],[76800,430,5]]) {
            for (let j=0;j<n;j++){
                const bin=Math.trunc(shift/grid.b)+j;
                const seen=lo!==undefined&&[lo,hi].some(k=>k%grid.S===bin%grid.S);
                const left=x+(bin*grid.b-shift)*1.02;
                svg+='<rect x="'+left+'" y="50" width="'+(grid.b*1.02-2)+'" height="166" rx="5" fill="'+(seen?"#dae8ff":"#f0f4fa")+'"/>';
                svg+='<text x="'+(left+20)+'" y="35" text-anchor="middle" font-size="15" fill="#405575">'+bin+'</text>';
            }
            svg+='<text x="'+x+'" y="254" font-size="18" fill="#405575">'+t("坐标偏移 ", "Offset ")+(shift?"+76,800":"0")+'</text>';
        }
        svg += '<path d="M406 150l10-34m0 34l10-34" fill="none" stroke="#798ba0" stroke-width="2"/>';
        for (const b of [...kept.filter(o => o !== box), ...(box ? [box] : [])]) {
            const x = (b.x - b.shift)*1.02 + (b.shift ? 430 : 18);
            const current = b === box;
            const color = current ? (keep ? "#2459cc" : "#b84523") : "#00796a";
            const y = current ? 193 : 76;
            svg += '<rect x="'+x+'" y="86" width="97.92" height="96" rx="4" fill="'+color+'" fill-opacity=".07" stroke="'+color+'" stroke-width="3" '+(current && !keep ? 'stroke-dasharray="8 4"' : '')+'/>';
            svg += '<line x1="'+(x+48.96)+'" x2="'+(x+48.96)+'" y1="134" y2="'+y+'" stroke="'+color+'"/><circle cx="'+(x+48.96)+'" cy="134" r="5" fill="'+color+'"/>';
            svg += '<text x="'+(x+48.96)+'" y="'+(current ? 211 : 72)+'" text-anchor="middle" font-size="20" font-weight="650" fill="'+color+'">'+b.id+'</text>';
        }
        $("wideGraph").innerHTML = svg + "</svg>";
    }

    const params = new URLSearchParams(location.search);
    let step = 0;
    $("wideSteps").innerHTML = steps.map((s, i) =>
        '<button data-key="'+i+'">'+(s.box ? s.box.id+' <small>'+s.box.score.toFixed(2)+'</small>' : t("结果", "Result"))+'</button>').join("");
    function draw(idx) {
        step = Math.max(0, Math.min(idx, steps.length - 1));
        const state = steps[step];
        selectButton("wideSteps", String(step));
        $("widePrev").disabled = step === 0;
        $("wideNext").disabled = step === steps.length - 1;
        $("wideKept").textContent = state.kept.map(b => b.id).join(" → ");
        if (state.box) {
            const {box, lo, hi, tests, keep} = state;
            const bins = lo === hi ? ""+lo : lo+"–"+hi;
            $("wideStep").textContent = t("当前框 ", "Candidate ") + box.id + "   ·   " + t("扫描桶 ", "Scan bin ") + bins;
            $("wideTitle").textContent = (keep ? t("保留 ", "Keep ") : t("拒绝 ", "Reject ")) + box.id;
            const last = tests[tests.length - 1];
            $("wideMessage").textContent = last ?
                "IoU("+box.id+", "+last.id+") = "+last.iou.toFixed(3)+(keep ?
                    t("，未超过 0.70。将当前框加入索引。", ". The overlap stays below 0.70. Add the box to the index.") :
                    t("，超过 0.70。停止搜索，不把当前框加入索引。", ". The overlap exceeds 0.70. Stop the search here.")) :
                t("访问的槽中没有保留框，直接加入索引。","The visited slots contain no retained boxes. Insert this box.");
        } else {
            $("wideStep").textContent=t("已处理 6 个框","6 boxes processed");
            $("wideTitle").textContent=t("保留 4 个框","4 boxes kept");
            $("wideMessage").textContent=t("A 拒绝 B，C 拒绝 E。分桶只决定需要检查哪些框。","A rejects B and C rejects E. The grid only determines which pairs to check.");
        }
        plot(state);
    }

    function show(wide) {
        selectButton("demoType", wide ? "wide" : "compact");
        $("wideDemo").hidden = !wide;
        $("compactDemo").hidden = $("compactParams").hidden = wide;
    }
    $("demoType").querySelectorAll("button").forEach(btn => {
        btn.onclick = () => show(btn.dataset.key === "wide");
    });
    $("wideSteps").querySelectorAll("button").forEach(btn => {
        btn.onclick = () => draw(Number(btn.dataset.key));
    });
    $("widePrev").onclick = () => draw(step - 1);
    $("wideNext").onclick = () => draw(step + 1);
    $("wideReset").onclick = () => draw(0);
    document.addEventListener("algorithm-change", () => { if (linear) show(false); });
    const initial = Number(params.get("candidate"));
    draw(Number.isInteger(initial) ? initial : 0);
    show(params.get("demo") === "wide" && params.get("mode") !== "linear");
})();
