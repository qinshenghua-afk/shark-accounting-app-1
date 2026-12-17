window.SharkApp = window.SharkApp || {};
(function (ns) {
  function polarToCartesian(cx, cy, r, deg) {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  // Interactive 6-Axis Radar Chart linked to live category spend
  ns.renderRadarChart = function (metrics) {
    const cats = ns.RADAR_CATEGORIES; // ["服饰","餐饮","居家","交通","其他","医疗"]
    const vals = cats.map(c => metrics.radarTotals[c] || 0);
    const maxVal = Math.max(2400, ...vals, 1);

    const cx = 148;
    const cy = 114;
    const maxR = 72;
    const angles = [0, 60, 120, 180, 240, 300];
    const dotColors = ["#9EE5D1", "#FF6B4A", "#FFA687", "#C9BAFA", "#FFD43B", "#FFAFCC"];

    const animate = !!ns.shouldAnimateCharts;
    const originStyle = `transform-origin:${cx}px ${cy}px`;

    // 4 concentric hexagonal guide rings
    const rings = [0.25, 0.5, 0.75, 1].map((ratio, idx) => {
      const pts = angles.map(a => {
        const p = polarToCartesian(cx, cy, maxR * ratio, a);
        return p.x.toFixed(1) + "," + p.y.toFixed(1);
      }).join(" ");
      const cls = animate ? ' class="anim-radar-ring"' : "";
      const st = animate ? ` style="${originStyle};--d:${idx * 55}ms"` : "";
      return '<polygon points="' + pts + '" fill="none" stroke="#E5DFCE" stroke-width="1.2"' + cls + st + ' />';
    }).join("");

    // Axis spokes
    const spokes = angles.map((a, idx) => {
      const p = polarToCartesian(cx, cy, maxR, a);
      const cls = animate ? ' class="anim-radar-spoke"' : "";
      const st = animate ? ` style="--d:${80 + idx * 35}ms"` : "";
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + p.x.toFixed(1) + '" y2="' + p.y.toFixed(1) + '" stroke="#DFD8C5" stroke-width="1.1"' + cls + st + ' />';
    }).join("");

    // Live data polygon points
    const dataPts = cats.map((cat, idx) => {
      const v = vals[idx];
      const r = v <= 0 ? 4 : Math.max(12, (v / maxVal) * maxR);
      return polarToCartesian(cx, cy, r, angles[idx]);
    });
    const polyPtsStr = dataPts.map(p => p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ");

    // Clickable vertices & outer category chips
    const verticesSvg = dataPts.map((p, idx) => {
      const cat = cats[idx];
      const cls = animate ? ' class="anim-radar-dot"' : "";
      const delay = animate ? `;--d:${260 + idx * 50}ms` : "";
      return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="5" fill="' + dotColors[idx] + '" stroke="#23202E" stroke-width="1.6"' + cls + ' style="cursor:pointer' + delay + '" data-nav="categoryBills" data-cat="' + cat + '" />';
    }).join("");

    const labelOffsets = [
      { dx: 0, dy: -22, anchor: "middle" },
      { dx: 26, dy: -6, anchor: "start" },
      { dx: 26, dy: 10, anchor: "start" },
      { dx: 0, dy: 20, anchor: "middle" },
      { dx: -26, dy: 10, anchor: "end" },
      { dx: -26, dy: -6, anchor: "end" }
    ];

    const labelsSvg = cats.map((cat, idx) => {
      const p = polarToCartesian(cx, cy, maxR + 10, angles[idx]);
      const off = labelOffsets[idx];
      const lx = p.x + off.dx * 0.55;
      const ly = p.y + off.dy * 0.55;
      const amt = Math.round(vals[idx]);
      const shortName = cat === "服饰" ? "衣" : cat === "餐饮" ? "食" : cat === "居家" ? "住" : cat === "交通" ? "行" : cat;
      const cls = animate ? ' class="anim-radar-label"' : "";
      const delay = animate ? `;--d:${320 + idx * 45}ms` : "";
      return `
        <g${cls} style="cursor:pointer${delay}" data-nav="categoryBills" data-cat="${cat}">
          <text x="${lx.toFixed(1)}" y="${(ly - 2).toFixed(1)}" text-anchor="${off.anchor}" font-size="11" font-weight="700" fill="#282824">${shortName}</text>
          <text x="${lx.toFixed(1)}" y="${(ly + 11).toFixed(1)}" text-anchor="${off.anchor}" font-size="10.5" font-weight="700" fill="#967615" font-family="Inter, sans-serif">¥${amt.toLocaleString()}</text>
        </g>
      `;
    }).join("");

    const polyCls = animate ? ' class="anim-radar-poly"' : "";
    const polySt = animate ? ` style="${originStyle}"` : "";

    return `
      <svg viewBox="0 0 296 228" width="100%" style="max-width:296px;display:block;overflow:visible">
        ${rings}
        ${spokes}
        <polygon points="${polyPtsStr}" fill="rgba(255, 107, 74, 0.24)" stroke="#23202E" stroke-width="2" stroke-linejoin="round"${polyCls}${polySt} />
        <circle cx="${cx}" cy="${cy}" r="3" fill="#23202E" />
        ${verticesSvg}
        ${labelsSvg}
      </svg>
    `;
  };

  // Stylized Neubrutalist Donut Chart (matches 消费图谱 145:179 & 预算计划 214:43)
  ns.renderDonutChart = function (slices, centerTop, centerBottom, size = 114) {
    const animate = !!ns.shouldAnimateCharts;
    const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0) || 1;
    const rOuter = size / 2 - 4;
    const rInner = rOuter * 0.56;
    const cx = size / 2 - 1;
    const cy = size / 2 - 1;
    const originStyle = `transform-origin:${cx}px ${cy}px`;

    let currentAngle = 0; // degrees from 12 o'clock
    const paths = [];
    let sliceIdx = 0;

    slices.forEach(s => {
      if (s.value <= 0) return;
      const frac = s.value / total;
      const sweep = Math.min(359.8, frac * 360);
      const startDeg = currentAngle;
      const endDeg = currentAngle + sweep;

      const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
      const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
      const p3 = polarToCartesian(cx, cy, rInner, endDeg);
      const p4 = polarToCartesian(cx, cy, rInner, startDeg);
      const largeArc = sweep > 180 ? 1 : 0;

      const d = [
        `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
        `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
        `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
        `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
        "Z"
      ].join(" ");

      const cls = animate ? ' class="anim-donut-slice"' : "";
      const delay = animate ? `--d:${sliceIdx * 75}ms;` : "";
      const cursor = s.category ? "cursor:pointer;" : "";
      const styleAttr = (animate || s.category) ? ` style="${cursor}${animate ? originStyle + ";" + delay : ""}"` : "";
      const catAttr = s.category ? ` data-nav="categoryBills" data-cat="${s.category}"` : "";
      paths.push(`<path d="${d}" fill="${s.color}" stroke="#23202E" stroke-width="1.5" stroke-linejoin="round"${cls}${styleAttr}${catAttr}><title>${s.label}: ¥${Math.round(s.value)}</title></path>`);
      currentAngle += sweep;
      sliceIdx++;
    });

    const centerCls = animate ? ' class="anim-donut-center"' : "";
    const centerSt = animate ? ` style="${originStyle}"` : "";

    return `
      <svg width="${size + 4}" height="${size + 4}" viewBox="0 0 ${size + 4} ${size + 4}" style="flex-shrink:0;overflow:visible">
        <circle cx="${cx + 3}" cy="${cy + 3}" r="${rOuter}" fill="#23202E"${animate ? ' class="anim-donut-center" style="' + originStyle + '"' : ""} />
        ${paths.join("")}
        <g${centerCls}${centerSt}>
          <circle cx="${cx}" cy="${cy}" r="${rInner}" fill="#FFFFFF" stroke="#23202E" stroke-width="1.5" />
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="10" fill="#74736B">${centerTop}</text>
          <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="13" font-weight="800" fill="#292735" font-family="Inter, sans-serif">${centerBottom}</text>
        </g>
      </svg>
    `;
  };

  // Interactive 18-Day Spend Trend Bar Chart (145:114)
  ns.renderTrendBars = function (metrics, dailyBudget) {
    const animate = !!ns.shouldAnimateCharts;
    const days = [];
    for (let d = 1; d <= 18; d++) {
      days.push({ day: d, amt: metrics.dayExpenseTotals[d] || 0 });
    }
    const maxAmt = Math.max(1800, ...days.map(x => x.amt));
    const chartH = 128;
    const budgetY = Math.max(12, chartH - (dailyBudget / maxAmt) * chartH);

    const barsHtml = days.map((item, idx) => {
      const h = item.amt <= 0 ? 4 : Math.max(8, Math.round((item.amt / maxAmt) * chartH));
      const over = item.amt > dailyBudget;
      const fill = item.amt <= 0 ? "#EAE5D5" : over ? "#FF6B4A" : "#9EE5D1";
      const topLabel = item.amt >= 1000 ? `<span style="font-size:8.5px;font-weight:700;color:#B84223;margin-bottom:2px">¥${item.amt}</span>` : "";
      const barCls = animate ? ' class="anim-trend-bar"' : "";
      const delay = animate ? `;--d:${idx * 32}ms` : "";
      return `
        <button data-nav="dayDetail" data-day="${item.day}" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:${chartH + 28}px" title="6月${item.day}日: ¥${item.amt}">
          ${topLabel}
          <div${barCls} style="width:10px;height:${h}px;background:${fill};border:1.2px solid #23202E;border-radius:4px 4px 2px 2px${delay}"></div>
          <span style="font-size:9px;color:#74736B;margin-top:4px;font-family:Inter,sans-serif">${item.day}</span>
        </button>
      `;
    }).join("");

    return `
      <div style="position:relative;padding-top:10px">
        <div${animate ? ' class="anim-trend-line"' : ""} style="position:absolute;left:0;right:0;top:${budgetY + 10}px;border-top:1.5px dashed #FF6B4A;pointer-events:none;z-index:2;display:flex;justify-content:flex-end">
          <span${animate ? ' class="anim-trend-pill"' : ""} style="background:#FFE3D6;border:1px solid #23202E;border-radius:99px;padding:1px 6px;font-size:9px;font-weight:700;margin-top:-10px;color:#23202E">预算线 ¥${dailyBudget}</span>
        </div>
        <div style="display:flex;align-items:flex-end;gap:3px;height:${chartH + 28}px">${barsHtml}</div>
      </div>
    `;
  };
})(window.SharkApp);
