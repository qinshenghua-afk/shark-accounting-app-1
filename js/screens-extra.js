window.SharkApp = window.SharkApp || {};
(function (ns) {
  function subHeader(title, rightHtml = "", deco = true) {
    return `
      <header class="page-header">
        <div class="header-left">
          <button class="back-btn" data-go-back="1">${ns.icon("chev-left", 15)}返回</button>
          <h1 class="page-title sub">${ns.escapeHtml(title)}</h1>
          ${deco ? ns.icon("孟菲斯 · 斜线与圆点", 42) : ""}
        </div>
        ${rightHtml}
      </header>
    `;
  }

  // Analytics Suite (145:3 趋势波峰 / 145:26 消费图谱 / 145:49 账单核对)
  ns.renderAnalytics = function (state, metrics) {
    const tab = state.analyticsTab || "trend";
    const totalExp = metrics.totalExpense || 1;

    // Weekday vs Weekend split (June 2025: 1,7,8,14,15 = Sun/Sat; weekdays = rest)
    const weekends = new Set([1, 7, 8, 14, 15, 21, 22, 28, 29]);
    let wdAmt = 0, wkAmt = 0;
    metrics.expenses.forEach(b => {
      if (weekends.has(b.day)) wkAmt += b.amount;
      else wdAmt += b.amount;
    });
    const wdPct = ((wdAmt / totalExp) * 100).toFixed(1);
    const wkPct = ((wkAmt / totalExp) * 100).toFixed(1);

    const atlasSlices = [
      { label: "餐饮", value: metrics.radarTotals["餐饮"], color: "#FFD43B", category: "餐饮" },
      { label: "居家", value: metrics.radarTotals["居家"], color: "#FFA687", category: "居家" },
      { label: "服饰", value: metrics.radarTotals["服饰"], color: "#9EE5D1", category: "服饰" },
      { label: "交通", value: metrics.radarTotals["交通"], color: "#C9BAFA", category: "交通" },
      { label: "其他", value: metrics.radarTotals["其他"], color: "#FFAFCC", category: "其他" }
    ];

    const chAlipay = metrics.channelTotals["支付宝"] || 0;
    const chWechat = metrics.channelTotals["微信支付"] || 0;
    const chCard = metrics.channelTotals["交通卡"] || 0;
    const chSum = chAlipay + chWechat + chCard || 1;

    const catsAudit = [
      { name: "餐饮", count: metrics.expenses.filter(b => b.category === "餐饮").length, amt: metrics.radarTotals["餐饮"] },
      { name: "居家", count: metrics.expenses.filter(b => b.category === "居家").length, amt: metrics.radarTotals["居家"] },
      { name: "服饰", count: metrics.expenses.filter(b => b.category === "服饰").length, amt: metrics.radarTotals["服饰"] },
      { name: "交通", count: metrics.expenses.filter(b => b.category === "交通").length, amt: metrics.radarTotals["交通"] },
      { name: "其他", count: metrics.expenses.filter(b => ["其他", "购物", "娱乐"].includes(b.category)).length, amt: metrics.radarTotals["其他"] },
      { name: "医疗", count: metrics.expenses.filter(b => b.category === "医疗").length, amt: metrics.radarTotals["医疗"] }
    ];

    return `
      ${subHeader(tab === "trend" ? "趋势分析" : tab === "atlas" ? "消费图谱" : "账单核对", `<span class="status-pill"><span class="dot green"></span>6月 · 已核对</span>`, false)}
      <div class="screen-pad">
        <div class="tab-switch-bar">
          <button class="${tab === "trend" ? "active" : ""}" data-analytics-tab="trend">趋势波峰</button>
          <button class="${tab === "atlas" ? "active" : ""}" data-analytics-tab="atlas">消费图谱</button>
          <button class="${tab === "reconcile" ? "active" : ""}" data-analytics-tab="reconcile">账单核对</button>
        </div>

        ${tab === "trend" ? `
          <section class="neo-card yellow" style="padding:14px 16px">
            <div style="font-size:11px;color:#3D382D">6月1日–18日 · 累计支出 (${metrics.expenses.length}笔)</div>
            <div class="num-font" style="font-size:27px;font-weight:800;margin:4px 0 8px">¥ ${ns.store.formatMoney(metrics.totalExpense)}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <span class="status-pill cream" style="font-size:10px;padding:3px 8px">日均 ¥${ns.store.formatMoney(metrics.totalExpense / 18)}</span>
              <span class="status-pill coral" style="font-size:10px;padding:3px 8px">超预算 ${metrics.overBudgetDays}天 (&gt;¥${state.dailyBudget})</span>
            </div>
          </section>

          <section class="neo-card" style="padding:14px;margin-top:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
              <strong style="font-size:14px">每日支出波峰 (点击柱子看当日)</strong>
              <span style="font-size:11px;color:#74736B">6/1–6/18</span>
            </div>
            ${ns.renderTrendBars(metrics, state.dailyBudget)}
          </section>

          <section class="neo-card" style="padding:14px;margin-top:12px">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px">
              <strong style="font-size:14px">大额支出与脉冲波峰</strong>
              <span style="font-size:11px;color:#74736B">Top 3 峰值日</span>
            </div>
            <div class="bill-row" data-nav="dayDetail" data-day="7">
              <div class="bill-info"><div class="bill-title">06/07 · 六月房租及物业</div><div class="bill-meta">居家 · 支付宝</div></div>
              <div class="bill-amount">−¥1,800.00</div>
            </div>
            <div class="bill-row" data-nav="dayDetail" data-day="12">
              <div class="bill-info"><div class="bill-title">06/12 · 夏季通勤穿搭套装</div><div class="bill-meta">服饰 · 微信支付</div></div>
              <div class="bill-amount">−¥1,200.00</div>
            </div>
            <div class="bill-row" data-nav="dayDetail" data-day="16">
              <div class="bill-info"><div class="bill-title">06/16 · 跨城高铁 + 家庭聚餐</div><div class="bill-meta">2笔消费合成当日峰值</div></div>
              <div class="bill-amount">−¥745.00</div>
            </div>
          </section>
        ` : tab === "atlas" ? `
          <section class="neo-card" style="padding:14px">
            <div style="display:flex;justify-content:space-between;margin-bottom:10px">
              <strong style="font-size:14px">分类支出结构</strong>
              <span style="font-size:11px;color:#74736B">共 ${metrics.expenses.length} 笔</span>
            </div>
            <div style="display:flex;align-items:center;gap:14px">
              ${ns.renderDonutChart(atlasSlices, "总支出", "¥" + ns.store.formatMoney(metrics.totalExpense, false), 124)}
              <div style="flex:1;display:flex;flex-direction:column;gap:7px">
                ${atlasSlices.map((s, idx) => `
                  <button${ns.shouldAnimateCharts ? ` class="anim-row-slide"` : ""} style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;width:100%${ns.shouldAnimateCharts ? `;--d:${90 + idx * 65}ms` : ""}" data-nav="categoryBills" data-cat="${s.category}">
                    <span style="display:inline-flex;align-items:center;gap:6px"><span style="width:9px;height:9px;border-radius:50%;background:${s.color};border:1.2px solid #23202E"></span>${s.label}</span>
                    <span class="num-font"><strong>¥${Math.round(s.value)}</strong> <span style="color:#74736B">${((s.value / totalExp) * 100).toFixed(1)}%</span></span>
                  </button>
                `).join("")}
              </div>
            </div>
          </section>

          <section class="neo-card" style="padding:14px;margin-top:12px">
            <div style="display:flex;justify-content:space-between;margin-bottom:10px">
              <strong style="font-size:14px">支付渠道占比</strong>
              <span style="font-size:11px;color:#74736B">合计 ¥${ns.store.formatMoney(metrics.totalExpense, false)}</span>
            </div>
            <div style="height:16px;border-radius:99px;border:1.5px solid #23202E;overflow:hidden;display:flex;margin-bottom:10px">
              <div${ns.shouldAnimateCharts ? ' class="anim-bar-x"' : ""} style="width:${(chAlipay / chSum) * 100}%;background:#9EE5D1;border-right:1.3px solid #23202E${ns.shouldAnimateCharts ? ";--d:40ms" : ""}"></div>
              <div${ns.shouldAnimateCharts ? ' class="anim-bar-x"' : ""} style="width:${(chWechat / chSum) * 100}%;background:#FFD43B;border-right:1.3px solid #23202E${ns.shouldAnimateCharts ? ";--d:140ms" : ""}"></div>
              <div${ns.shouldAnimateCharts ? ' class="anim-bar-x"' : ""} style="width:${(chCard / chSum) * 100}%;background:#C9BAFA${ns.shouldAnimateCharts ? ";--d:240ms" : ""}"></div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
              <div class="neo-card mint${ns.shouldAnimateCharts ? " anim-card-rise" : ""}" style="padding:8px;box-shadow:var(--shadow-sm)${ns.shouldAnimateCharts ? ";--d:90ms" : ""}">
                <div style="font-size:11px;font-weight:700">支付宝</div>
                <div class="num-font" style="font-size:14px;font-weight:800;margin:4px 0">¥${Math.round(chAlipay).toLocaleString()}</div>
                <div style="font-size:10px;color:#74736B">${metrics.channelCounts["支付宝"]}笔 · ${((chAlipay / chSum) * 100).toFixed(1)}%</div>
              </div>
              <div class="neo-card yellow${ns.shouldAnimateCharts ? " anim-card-rise" : ""}" style="padding:8px;box-shadow:var(--shadow-sm);background:#FFF5D5${ns.shouldAnimateCharts ? ";--d:170ms" : ""}">
                <div style="font-size:11px;font-weight:700">微信支付</div>
                <div class="num-font" style="font-size:14px;font-weight:800;margin:4px 0">¥${Math.round(chWechat).toLocaleString()}</div>
                <div style="font-size:10px;color:#74736B">${metrics.channelCounts["微信支付"]}笔 · ${((chWechat / chSum) * 100).toFixed(1)}%</div>
              </div>
              <div class="neo-card lavender${ns.shouldAnimateCharts ? " anim-card-rise" : ""}" style="padding:8px;box-shadow:var(--shadow-sm)${ns.shouldAnimateCharts ? ";--d:250ms" : ""}">
                <div style="font-size:11px;font-weight:700">交通卡</div>
                <div class="num-font" style="font-size:14px;font-weight:800;margin:4px 0">¥${Math.round(chCard).toLocaleString()}</div>
                <div style="font-size:10px;color:#74736B">${metrics.channelCounts["交通卡"]}笔 · ${((chCard / chSum) * 100).toFixed(1)}%</div>
              </div>
            </div>
          </section>

          <section class="neo-card yellow" style="padding:14px;margin-top:12px;background:#FFE89E">
            <strong style="font-size:14px">工作日 vs 周末消费对比</strong>
            <div style="margin-top:10px">
              <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:4px"><span>工作日</span><strong>¥${Math.round(wdAmt).toLocaleString()} · ${wdPct}%</strong></div>
              <div class="budget-bar-track"><div class="budget-bar-fill${ns.shouldAnimateCharts ? " anim-bar-x" : ""}" style="width:${wdPct}%;background:#FFD43B${ns.shouldAnimateCharts ? ";--d:120ms" : ""}"></div></div>
            </div>
            <div style="margin-top:10px">
              <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:4px"><span>周末</span><strong>¥${Math.round(wkAmt).toLocaleString()} · ${wkPct}%</strong></div>
              <div class="budget-bar-track"><div class="budget-bar-fill${ns.shouldAnimateCharts ? " anim-bar-x" : ""}" style="width:${wkPct}%;background:#FF6B4A${ns.shouldAnimateCharts ? ";--d:220ms" : ""}"></div></div>
            </div>
          </section>
        ` : `
          <section class="neo-card" style="padding:14px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
              <strong style="font-size:14px">6月收支流向对比 (已全部对平)</strong>
              <span class="status-pill${ns.shouldAnimateCharts ? " anim-stamp-in" : ""}" style="font-size:10px;padding:2px 8px${ns.shouldAnimateCharts ? ";--d:80ms" : ""}">差额 ¥0</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;font-size:12.5px">
              <div style="display:flex;justify-content:space-between"><span>总收入 (${metrics.incomes.length}笔)</span><strong class="num-font" style="color:#198754">+¥${ns.store.formatMoney(metrics.totalIncome)}</strong></div>
              <div style="display:flex;justify-content:space-between"><span>总支出 (${metrics.expenses.length}笔)</span><strong class="num-font">−¥${ns.store.formatMoney(metrics.totalExpense)}</strong></div>
              <div style="height:1px;background:var(--line-soft)"></div>
              <div style="display:flex;justify-content:space-between;font-weight:800"><span>净结余</span><span class="num-font">¥${ns.store.formatMoney(metrics.balance)}</span></div>
            </div>
          </section>

          <section class="neo-card" style="padding:12px 14px;margin-top:12px">
            <div style="display:flex;justify-content:space-between;margin-bottom:8px">
              <strong style="font-size:14px">分类逐笔核对总表</strong>
              <span style="font-size:11px;color:#74736B">${metrics.monthBills.length}笔明细已全核对</span>
            </div>
            ${catsAudit.map((c, idx) => `
              <div class="bill-row${ns.shouldAnimateCharts ? " anim-row-slide" : ""}" style="padding:9px 2px${ns.shouldAnimateCharts ? `;--d:${idx * 55}ms` : ""}" data-nav="categoryBills" data-cat="${c.name}">
                <div><strong style="font-size:13px">${c.name}</strong> <span style="font-size:11px;color:#74736B">${c.count}笔 · ${((c.amt / totalExp) * 100).toFixed(1)}%</span></div>
                <div style="display:flex;align-items:center;gap:8px">
                  <span class="num-font" style="font-weight:700;font-size:13px">−¥${ns.store.formatMoney(c.amt)}</span>
                  <span class="status-pill${ns.shouldAnimateCharts ? " anim-stamp-in" : ""}" style="font-size:9.5px;padding:1px 7px${ns.shouldAnimateCharts ? `;--d:${110 + idx * 55}ms` : ""}">已平</span>
                </div>
              </div>
            `).join("")}
          </section>
        `}
      </div>
    `;
  };

  // Category Bills (64:11)
  ns.renderCategoryBills = function (state, metrics) {
    const cat = state.selectedCategory || "餐饮";
    const items = metrics.expenses.filter(b => cat === "其他" ? ["其他", "购物", "娱乐"].includes(b.category) : b.category === cat);
    const sum = items.reduce((s, b) => s + b.amount, 0);

    return `
      ${subHeader("分类账单", `<span class="status-pill cream">${cat}</span>`)}
      <div class="screen-pad">
        <section class="neo-card yellow" style="padding:15px 16px">
          <div style="font-size:11px">06.01 — 06.30 · 全月支出记录</div>
          <div style="font-size:22px;font-weight:800;margin:4px 0">${cat} · ¥${ns.store.formatMoney(sum, false)}</div>
          <div style="font-size:11.5px">共 ${items.length} 笔已逐笔核对 (100%)</div>
        </section>

        <div class="section-row">
          <h2 class="section-title">记账明细</h2>
          <span style="font-size:11px;color:#74736B">点击记录可编辑或删除</span>
        </div>
        <section class="neo-card">
          ${items.length
            ? items.map(b => ns.renderBillRow(b, { showDate: true })).join("")
            : `<div style="padding:26px 16px;text-align:center;font-size:12.5px;color:#74736B">本月暂无 ${cat} 消费记录</div>`}
        </section>
      </div>
    `;
  };

  // Day Detail (78:329)
  ns.renderDayDetail = function (state, metrics) {
    const day = state.selectedDay || 18;
    const dayBills = metrics.monthBills.filter(b => b.day === day);
    const exp = metrics.dayExpenseTotals[day] || 0;
    const inc = metrics.dayIncomeTotals[day] || 0;

    return `
      ${subHeader(`6月${day}日 账单详情`, `<span class="status-pill ${exp > state.dailyBudget ? "coral" : ""}">${exp > state.dailyBudget ? "超预算" : "正常"}</span>`, false)}
      <div class="screen-pad">
        <section class="neo-card yellow" style="padding:15px 16px">
          <div style="font-size:11.5px">2025年 06月${String(day).padStart(2, "0")}日</div>
          <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:6px">
            <div><span style="font-size:11px">当日支出</span><div class="num-font" style="font-size:26px;font-weight:800">¥${ns.store.formatMoney(exp)}</div></div>
            <div style="text-align:right"><span style="font-size:11px">当日收入</span><div class="num-font" style="font-size:18px;font-weight:800;color:#198754">+¥${ns.store.formatMoney(inc)}</div></div>
          </div>
        </section>

        <div class="section-row">
          <h2 class="section-title">当日共 ${dayBills.length} 笔</h2>
          <button class="section-action" data-add-on-day="${day}">+ 补记一笔</button>
        </div>
        <section class="neo-card">
          ${dayBills.length
            ? dayBills.map(b => ns.renderBillRow(b)).join("")
            : `<div style="padding:26px 16px;text-align:center;font-size:12.5px;color:#74736B">当日无消费记录</div>`}
        </section>
      </div>
    `;
  };

  // Bill Search (208:43) — IME-safe live Chinese search
  ns.getFilteredSearchBills = function (state, metrics) {
    const q = (state.searchQuery || "").trim().toLowerCase();
    const f = state.searchFilter || "all";
    return metrics.monthBills.filter(b => {
      if (f === "food" && b.category !== "餐饮") return false;
      if (f === "alipay" && b.account !== "支付宝") return false;
      if (f === "wechat" && b.account !== "微信支付") return false;
      if (f === "large" && b.amount <= 200) return false;
      if (q) {
        const hay = `${b.title} ${b.category} ${b.account} ${b.mood || ""} ${b.amount}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  };

  ns.renderBillSearchResultsHtml = function (filtered) {
    return filtered.length
      ? filtered.map(b => ns.renderBillRow(b, { showDate: true })).join("")
      : `<div style="padding:24px;text-align:center;font-size:12.5px;color:#74736B">没有找到匹配的账单</div>`;
  };

  ns.renderBillSearch = function (state, metrics) {
    const f = state.searchFilter || "all";
    const filtered = ns.getFilteredSearchBills(state, metrics);

    const tags = [
      { id: "all", label: `全部 ${metrics.monthBills.length}笔`, bg: "#FFD43B" },
      { id: "food", label: `餐饮 ¥${Math.round(metrics.radarTotals["餐饮"])}`, bg: "#FFEAA5" },
      { id: "alipay", label: `支付宝 ¥${Math.round(metrics.channelTotals["支付宝"])}`, bg: "#E4F9F2" },
      { id: "wechat", label: `微信 ¥${Math.round(metrics.channelTotals["微信支付"])}`, bg: "#FFE5F0" },
      { id: "large", label: "大额 >¥200", bg: "#EFEAFF" }
    ];

    return `
      ${subHeader("账单搜索", `<span class="status-pill" id="bill-search-count">${filtered.length}笔匹配</span>`)}
      <div class="screen-pad">
        <form class="neo-card search-bar-card" id="bill-search-form" action="javascript:void(0)" autocomplete="off">
          <label for="bill-search-input" class="search-bar-label" id="bill-search-label">
            ${ns.icon("search", 18)}
            <input id="bill-search-input" class="search-bar-input" type="search" inputmode="text" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" value="${ns.escapeHtml(state.searchQuery)}" placeholder="点击输入中文关键词：拿铁 / 房租 / 支付宝..." />
          </label>
          <button type="button" id="clear-search-btn" class="search-clear-btn" style="${state.searchQuery ? "" : "display:none"}">清空</button>
        </form>

        <div style="font-size:12px;font-weight:700;margin:14px 0 8px">热门筛选标签</div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:14px">
          ${tags.map(t => `
            <button class="chip-btn" style="background:${f === t.id ? t.bg : "#FFFFFF"};font-weight:${f === t.id ? 800 : 600}" data-search-filter="${t.id}">${t.label}</button>
          `).join("")}
        </div>

        <div style="font-size:12px;font-weight:700;margin-bottom:8px">匹配账单 (已核对)</div>
        <section class="neo-card" id="bill-search-results">
          ${ns.renderBillSearchResultsHtml(filtered)}
        </section>
      </div>
    `;
  };

  // Bill Detail & Edit (208:188)
  ns.renderBillDetail = function (state) {
    const bill = state.bills.find(b => b.id === state.selectedBillId) || state.bills[0];
    if (!bill) return subHeader("账单详情") + `<div class="screen-pad"><div class="neo-card" style="padding:24px;text-align:center">记录不存在</div></div>`;

    return `
      ${subHeader("账单详情", `<span class="status-pill cream">${bill.type === "income" ? "收入" : "支出"}</span>`, false)}
      <div class="screen-pad">
        <section class="neo-card yellow" style="padding:16px">
          <div style="font-size:11.5px">${bill.category} · 06月${String(bill.day).padStart(2, "0")}日 ${bill.time}</div>
          <div class="num-font" style="font-size:30px;font-weight:800;margin:6px 0">${bill.type === "income" ? "+" : "−"}¥ ${ns.store.formatMoney(bill.amount)}</div>
          <div style="font-size:12px">账户：${ns.escapeHtml(bill.account)} · 心情：${ns.escapeHtml(bill.mood || "日常记录")}</div>
        </section>

        <section class="neo-card" style="padding:14px;margin-top:14px;display:flex;flex-direction:column;gap:12px">
          <div>
            <label style="font-size:11.5px;font-weight:700;display:block;margin-bottom:4px">账单备注</label>
            <input id="edit-bill-title" class="neo-input" value="${ns.escapeHtml(bill.title)}" />
          </div>
          <div>
            <label style="font-size:11.5px;font-weight:700;display:block;margin-bottom:4px">金额 (元)</label>
            <input id="edit-bill-amount" type="number" step="0.01" class="neo-input num-font" value="${bill.amount}" />
          </div>
          <div>
            <label style="font-size:11.5px;font-weight:700;display:block;margin-bottom:4px">支付账户</label>
            <select id="edit-bill-account" class="neo-input">
              ${ns.ACCOUNTS.map(a => `<option value="${a.id}" ${a.id === bill.account ? "selected" : ""}>${a.name}</option>`).join("")}
            </select>
          </div>
        </section>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px">
          <button class="neo-btn pink" style="height:46px" data-delete-bill="${bill.id}">删除记录</button>
          <button class="neo-btn yellow" style="height:46px" data-save-bill="${bill.id}">保存修改</button>
        </div>
      </div>
    `;
  };

  // Monthly Budget Management (56:16)
  ns.renderBudgetManage = function (state) {
    return `
      ${subHeader("每月预算", `<button style="font-size:13px;font-weight:700;color:#967615" data-modal="monthlyBudget">调整</button>`, false)}
      <div class="screen-pad">
        <div class="section-row" style="margin-top:4px"><h2 class="section-title">预算设置</h2></div>
        <section class="neo-card" style="padding:14px 16px;display:flex;justify-content:space-between;align-items:center">
          <div>
            <div style="font-size:12px;font-weight:700">每月预算</div>
            <div class="num-font" style="font-size:22px;font-weight:800;margin:4px 0">总预算 ¥${ns.store.formatMoney(state.monthlyBudget, false)}</div>
            <div style="font-size:11px;color:#74736B">设置每月支出上限</div>
          </div>
          <button class="neo-btn yellow" style="padding:8px 14px;font-size:12.5px" data-modal="monthlyBudget">设置 ›</button>
        </section>

        <section class="neo-card" style="padding:14px 16px;margin-top:12px;display:flex;justify-content:space-between;align-items:center">
          <div>
            <div style="font-size:13.5px;font-weight:700">每日预算</div>
            <div style="font-size:11px;color:#74736B;margin-top:4px">用于日历超支提醒 · 不影响月预算总额</div>
          </div>
          <div style="text-align:right">
            <div class="num-font" style="font-size:15px;font-weight:800">¥${state.dailyBudget} / 天</div>
            <button class="section-action" style="margin-top:4px" data-modal="dailyBudget">修改 ›</button>
          </div>
        </section>

        <section class="neo-card dark" style="padding:16px;margin-top:14px">
          <div style="color:#FFD43B;font-weight:800;font-size:14px;margin-bottom:6px">大目标，拆成每一天</div>
          <div style="font-size:12px;line-height:1.55;opacity:0.9">月预算控制整月支出；每日预算用于单日超支提醒。两项可独立设置，让花钱更有计划。</div>
        </section>
      </div>
    `;
  };

  // Splash Screen (56:17 启动 · 品牌加载 & 64:231 启动进度条)
  ns.renderSplash = function () {
    return `
      <div class="splash-screen">
        <button class="splash-skip-btn" data-skip-splash="1">跳过 ›</button>
        <div class="splash-hero">
          <div class="splash-decor" style="left:32px;top:92px">${ns.icon("memphis-mint-circle", 40)}</div>
          <div class="splash-decor" style="right:36px;top:46px">${ns.icon("memphis-pink-dot", 18)}</div>
          <div class="splash-decor" style="right:20px;bottom:86px">${ns.icon("孟菲斯 · 斜线与圆点", 52)}</div>
          <div class="splash-decor" style="left:36px;bottom:34px">${ns.icon("孟菲斯 · 斜线与圆点", 52)}</div>
          <div class="splash-decor" style="right:42px;bottom:14px;transform:rotate(14deg)">${ns.icon("memphis-purple-tri", 22)}</div>

          <div class="splash-emblem">${ns.icon("shark-mascot-stylized", 76)}</div>
          <h1 class="splash-title">鲨鱼记账</h1>
          <p class="splash-slogan">轻松记一笔，生活更有底</p>
        </div>

        <div class="splash-loader-box">
          <div class="splash-progress-track" aria-label="应用加载进度">
            <div class="splash-progress-fill"></div>
          </div>
          <div style="font-size:11px;color:var(--ink-muted)">正在开启记账生活…</div>
        </div>

        <div style="text-align:center;line-height:1.6">
          <div style="font-size:12px;color:var(--ink-primary)">记下生活，存下小确幸</div>
          <div style="font-size:9px;letter-spacing:2px;color:var(--ink-muted);font-family:Inter,sans-serif;margin-top:4px">SHARK ACCOUNTING</div>
        </div>
      </div>
    `;
  };

  // Profile Secondary Screens & Login (11:163, 209:43, 209:92, 209:146, 209:231, 209:278, 209:313, 209:367, 209:408)
  ns.renderExtraProfileScreen = function (state, metrics) {
    const s = state.screen;
    if (s === "books") {
      return `
        ${subHeader("账本管理", `<span class="status-pill cream">${state.books.length}个账本</span>`)}
        <div class="screen-pad">
          ${state.books.map(b => `
            <section class="neo-card interactive" style="padding:14px 16px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;background:${b.active ? "#FFD43B" : "#FFFFFF"}" data-switch-book="${b.id}">
              <div style="display:flex;align-items:center;gap:12px;min-width:0">
                ${ns.icon("book", 24)}
                <div style="min-width:0">
                  <div style="font-size:14.5px;font-weight:800">${ns.escapeHtml(b.name)}${b.active ? " (使用中)" : ""}</div>
                  <div style="font-size:11px;color:${b.active ? "#23202E" : "#74736B"};margin-top:3px">${ns.escapeHtml(b.desc)}</div>
                </div>
              </div>
              <span class="status-pill" style="background:${b.active ? "#FFFDF1" : "#F3EFE2"};flex-shrink:0">${b.active ? "使用中" : "切换"}</span>
            </section>
          `).join("")}
          <button class="neo-btn mint full" style="margin-top:8px" data-modal="newBook">+ 新建自定义账本</button>
        </div>
      `;
    }
    if (s === "accounts") {
      return `
        ${subHeader("资产账户", `<span class="status-pill">4个账户</span>`)}
        <div class="screen-pad">
          <section class="neo-card yellow" style="padding:15px 16px;margin-bottom:12px">
            <div style="font-size:11.5px">6月净结余流动汇总</div>
            <div class="num-font" style="font-size:28px;font-weight:800;margin:4px 0">¥ ${ns.store.formatMoney(metrics.balance)}</div>
            <div style="font-size:11.5px">总收入 ¥${ns.store.formatMoney(metrics.totalIncome)} | 总支出 ¥${ns.store.formatMoney(metrics.totalExpense)}</div>
          </section>
          ${ns.ACCOUNTS.map(a => {
            const amt = metrics.channelTotals[a.id] || 0;
            const cnt = metrics.channelCounts[a.id] || 0;
            const pct = metrics.totalExpense > 0 ? ((amt / metrics.totalExpense) * 100).toFixed(1) : "0.0";
            return `
              <section class="neo-card interactive" style="padding:13px 15px;margin-bottom:10px;background:${a.badge};display:flex;justify-content:space-between;align-items:center" data-filter-account="${a.id}">
                <div style="display:flex;align-items:center;gap:10px">
                  ${ns.icon("wallet", 20)}
                  <div>
                    <div style="font-size:14px;font-weight:800">${a.name}</div>
                    <div style="font-size:11px;color:#74736B;margin-top:2px">${a.id === "招商银行卡" ? `本月工资 +¥10,500.00` : `本月支出 ¥${Math.round(amt).toLocaleString()} (${cnt}笔) · ${a.note}`}</div>
                  </div>
                </div>
                <strong class="num-font" style="font-size:13px">${a.id === "招商银行卡" ? "收入主卡" : pct + "%"}</strong>
              </section>
            `;
          }).join("")}
        </div>
      `;
    }
    if (s === "categories") {
      const expCats = ns.EXPENSE_CATEGORIES.concat(state.customCategories || []);
      const totalCatCount = expCats.length + ns.INCOME_CATEGORIES.length;
      return `
        ${subHeader("分类管理", `<span class="status-pill cream">${totalCatCount}个分类</span>`)}
        <div class="screen-pad">
          <div class="section-row" style="margin-top:4px">
            <h2 class="section-title">支出分类 (${expCats.length}项)</h2>
            <button class="section-action" data-modal="newCategory">+ 新增分类</button>
          </div>
          <div class="category-grid-8" style="background:#FFFFFF;border:var(--border-card);border-radius:14px;box-shadow:var(--shadow-card);padding:14px">
            ${expCats.map(c => `
              <button class="cat-choice-btn active" data-nav="categoryBills" data-cat="${ns.escapeHtml(c.id)}">
                <div class="cat-icon-box lg" style="background:${c.pastel}">${ns.icon(c.icon, 22)}</div>
                <span>${ns.escapeHtml(c.name)}</span>
              </button>
            `).join("")}
          </div>
          <div class="section-row"><h2 class="section-title">收入分类 (${ns.INCOME_CATEGORIES.length}项)</h2></div>
          <div class="category-grid-8" style="background:#FFFFFF;border:var(--border-card);border-radius:14px;box-shadow:var(--shadow-card);padding:14px;grid-template-columns:repeat(4,1fr)">
            ${ns.INCOME_CATEGORIES.map(c => `
              <div class="cat-choice-btn active">
                <div class="cat-icon-box lg" style="background:${c.pastel}">${ns.icon(c.icon, 22)}</div>
                <span>${c.name}</span>
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }
    if (s === "exportReport") {
      const fmt = state.settings.exportFormat || "XLSX";
      const formats = [
        { id: "XLSX", title: "Excel 表格 (.xlsx)", desc: "含明细页 + 分类统计页 · 推荐" },
        { id: "CSV", title: "CSV 通用格式 (.csv)", desc: "轻量纯文本 · 兼容各类表格软件" },
        { id: "PDF", title: "PDF 核对账单 (.pdf)", desc: "适合打印与月度对账存档" }
      ];
      return `
        ${subHeader("账单导出", `<span class="status-pill">${metrics.monthBills.length}笔可导</span>`)}
        <div class="screen-pad">
          <section class="neo-card yellow" style="padding:15px 16px;margin-bottom:14px">
            <div style="font-size:13px;font-weight:800">当前账期：${state.monthKey}（共 ${metrics.monthBills.length} 笔）</div>
            <div style="font-size:11.5px;margin-top:6px">包含 ${metrics.expenses.length} 笔支出 (¥${ns.store.formatMoney(metrics.totalExpense, false)}) + ${metrics.incomes.length} 笔收入 (¥${ns.store.formatMoney(metrics.totalIncome, false)})</div>
            <div style="font-size:11.5px;margin-top:4px">支持导出核对明细与分类汇总报表</div>
          </section>

          <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px">
            ${formats.map(f => `
              <button class="neo-card interactive" style="padding:13px 14px;display:flex;align-items:center;gap:12px;text-align:left;background:${fmt === f.id ? "#FFD43B" : "#FFFFFF"}" data-pick-export="${f.id}">
                ${ns.icon("export", 22)}
                <div style="flex:1">
                  <div style="font-size:13.5px;font-weight:800">${f.title}</div>
                  <div style="font-size:11px;color:${fmt === f.id ? "#23202E" : "#74736B"};margin-top:3px">${f.desc}</div>
                </div>
                <span class="status-pill" style="font-size:10px;padding:2px 8px;background:${fmt === f.id ? "#FFFDF1" : "#F3EFE2"}">${fmt === f.id ? "已选" : "选择"}</span>
              </button>
            `).join("")}
          </div>

          <button class="neo-btn yellow full" data-run-export="1">立即生成并导出 (${metrics.monthBills.length} 笔 · ${fmt})</button>
        </div>
      `;
    }
    if (s === "settings") {
      return `
        ${subHeader("系统设置")}
        <div class="screen-pad">
          <section class="neo-card">
            <div class="settings-row" data-cycle-currency="1">
              <span class="settings-row-left">记账货币</span>
              <span class="settings-row-right">${ns.escapeHtml(state.settings.currency)} ›</span>
            </div>
            <div class="settings-row" data-cycle-startday="1">
              <span class="settings-row-left">每月起始日</span>
              <span class="settings-row-right">${ns.escapeHtml(state.settings.monthStartDay)} ›</span>
            </div>
            <div class="settings-row" data-nav="home" data-tab="home">
              <span class="settings-row-left">首页默认视图</span>
              <span class="settings-row-right">${ns.escapeHtml(state.settings.homeDefaultView)}</span>
            </div>
            <div class="settings-row" data-toggle-setting="animationsEnabled">
              <span class="settings-row-left">图表灵动单次动效</span>
              <div class="neo-switch ${state.settings.animationsEnabled ? "on" : ""}"></div>
            </div>
            <div class="settings-row" data-toggle-setting="soundFeedback">
              <span class="settings-row-left">记账按键音效与震动</span>
              <div class="neo-switch ${state.settings.soundFeedback ? "on" : ""}"></div>
            </div>
            <div class="settings-row" data-toggle-setting="reminderEnabled">
              <span class="settings-row-left">每日记账定时提醒 (${state.settings.reminderTime})</span>
              <div class="neo-switch ${state.settings.reminderEnabled ? "on" : ""}"></div>
            </div>
            <div class="settings-row" data-replay-splash="1">
              <span class="settings-row-left">重播品牌启动加载页</span>
              <span class="settings-row-right">体验 ›</span>
            </div>
            <div class="settings-row" data-reset-demo="1">
              <span class="settings-row-left" style="color:var(--brand-coral)">重置为 6月 32笔对平演示数据</span>
              <span class="settings-row-right">重置 ›</span>
            </div>
            <div class="settings-row">
              <span class="settings-row-left">当前版本</span>
              <span class="settings-row-right">鲨鱼记账 v2.6.0</span>
            </div>
          </section>
          ${state.user.loggedIn ? `<button class="neo-btn pink full" style="margin-top:14px" data-logout="1">退出当前账号登录</button>` : `<button class="neo-btn yellow full" style="margin-top:14px" data-nav="login">登录账号</button>`}
        </div>
      `;
    }
    if (s === "cloudBackup") {
      return `
        ${subHeader("云端备份", `<span class="status-pill">实时加密</span>`)}
        <div class="screen-pad">
          <section class="neo-card mint" style="padding:18px 16px;text-align:center;margin-bottom:16px">
            <div style="display:flex;justify-content:center;margin-bottom:10px">${ns.icon("cloud", 36)}</div>
            <strong style="font-size:15.5px;display:block">${state.user.loggedIn ? "端到端加密云备份 · 已开启" : "端到端加密云备份"}</strong>
            <div style="font-size:12px;color:#55544E;margin-top:6px">
              ${state.user.loggedIn
                ? `已与账号 ${ns.escapeHtml(state.user.name)} 实时同步全部 ${state.bills.length} 笔账单（${ns.escapeHtml(state.settings.lastSyncTime)}）`
                : `登录后即可将 ${state.bills.length} 笔账单自动同步至云端`}
            </div>
          </section>
          ${state.user.loggedIn
            ? `<button class="neo-btn yellow full" data-sync-cloud="1">立即同步至云端 (${state.bills.length} 笔)</button>`
            : `<button class="neo-btn yellow full" data-nav="login">前往登录并开启云同步</button>`}
        </div>
      `;
    }
    if (s === "help") {
      return `
        ${subHeader("帮助与反馈")}
        <div class="screen-pad">
          <div style="display:flex;flex-direction:column;gap:12px">
            ${ns.FAQ_ITEMS.map(item => `
              <section class="neo-card" style="padding:13px 14px">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
                  ${ns.icon("help", 18)}
                  <strong style="font-size:13px">${item.q}</strong>
                </div>
                <p style="font-size:11.5px;color:#74736B;margin:0;line-height:1.5">${item.a}</p>
              </section>
            `).join("")}
          </div>
          <button class="neo-btn yellow full" style="margin-top:16px" data-modal="feedback">我要提交反馈或建议</button>
        </div>
      `;
    }
    if (s === "privacy") {
      return `
        ${subHeader("隐私与安全", `<span class="status-pill cream">安全保护</span>`)}
        <div class="screen-pad">
          <section class="neo-card" style="padding:16px;text-align:center;background:#FFE0EC;margin-bottom:14px">
            <div style="display:flex;justify-content:center;margin-bottom:8px">${ns.icon("shield", 32)}</div>
            <strong style="font-size:15px;display:block">您的账单数据仅归您所有</strong>
            <div style="font-size:11.5px;color:#55544E;margin-top:6px">支持本地存储优先与 HTTPS 传输加密，不向第三方共享消费隐私</div>
          </section>

          <section class="neo-card">
            <button class="settings-row" style="width:100%" data-legal-doc="terms">
              <div style="text-align:left">
                <div style="font-size:13px;font-weight:700">《用户服务协议》</div>
                <div style="font-size:11px;color:#74736B;margin-top:2px">查看完整条款与使用规范</div>
              </div>
              <span class="settings-row-right">${ns.icon("chev-right", 13)}</span>
            </button>
            <button class="settings-row" style="width:100%" data-legal-doc="privacy">
              <div style="text-align:left">
                <div style="font-size:13px;font-weight:700">《隐私保护政策》</div>
                <div style="font-size:11px;color:#74736B;margin-top:2px">最小权限原则 · 无广告追踪</div>
              </div>
              <span class="settings-row-right">${ns.icon("chev-right", 13)}</span>
            </button>
            <div class="settings-row" data-toggle-setting="appLock">
              <div style="text-align:left">
                <div style="font-size:13px;font-weight:700">应用锁与面容解锁</div>
                <div style="font-size:11px;color:#74736B;margin-top:2px">${state.settings.appLock ? "已开启快捷保护" : "点击开启应用锁保护"}</div>
              </div>
              <div class="neo-switch ${state.settings.appLock ? "on" : ""}"></div>
            </div>
          </section>
        </div>
      `;
    }
    if (s === "login") {
      const lf = state.loginForm;
      const isPwd = lf.mode === "password";
      return `
        <header class="page-header">
          <div class="header-left">
            <h1 class="page-title">登录</h1>
            ${ns.icon("孟菲斯 · 斜线与圆点", 48)}
          </div>
          <button style="font-size:12.5px;color:#74736B;font-weight:600" data-skip-splash="home">暂不登录</button>
        </header>

        <div class="screen-pad">
          <div class="login-brand-wrap">
            <div class="splash-decor" style="left:18px;top:16px">${ns.icon("memphis-mint-circle", 36)}</div>
            <div class="splash-decor" style="right:14px;top:44px">${ns.icon("孟菲斯 · 斜线与圆点", 48)}</div>
            <div class="login-emblem">${ns.icon("shark-mascot-stylized", 52)}</div>
            <div style="font-size:24px;font-weight:800;margin-top:12px">鲨鱼记账</div>
            <div style="font-size:12px;color:#74736B;margin-top:4px">轻松记一笔，生活更有底</div>
          </div>

          ${state.user.loggedIn ? `
            <section class="neo-card mint" style="padding:14px 16px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center">
              <div>
                <div style="font-size:13.5px;font-weight:800">当前已登录：${ns.escapeHtml(state.user.name)}</div>
                <div style="font-size:11px;color:#55544E;margin-top:3px">${ns.escapeHtml(state.user.subtitle)}</div>
              </div>
              <button class="neo-btn pink" style="padding:6px 12px;font-size:11.5px" data-logout="1">退出登录</button>
            </section>
          ` : ""}

          <div style="font-size:21px;font-weight:800">欢迎回来</div>
          <div style="font-size:11.5px;color:#74736B;margin:4px 0 14px;display:flex;justify-content:space-between;align-items:center">
            <span>演示：点击手机号与验证码可自动填入</span>
            <button style="font-size:11px;font-weight:700;color:#967615" data-autofill-phone="1">一键填入示例</button>
          </div>

          <div style="display:flex;flex-direction:column;gap:11px">
            <div class="login-input-row">
              <span class="login-prefix">+86</span>
              <input id="login-phone" type="tel" maxlength="11" placeholder="请输入手机号" value="${ns.escapeHtml(lf.phone)}" />
            </div>

            ${isPwd ? `
              <div class="login-input-row">
                ${ns.icon("lock", 18)}
                <input id="login-pass" type="password" placeholder="请输入密码（演示任意非空）" value="${ns.escapeHtml(lf.password)}" />
              </div>
            ` : `
              <div class="login-input-row" style="padding-right:8px">
                <input id="login-code" type="text" maxlength="6" placeholder="请输入验证码" value="${ns.escapeHtml(lf.code)}" />
                <button class="login-code-btn" data-send-code="1" ${lf.countdown > 0 ? "disabled" : ""}>
                  ${lf.countdown > 0 ? `${lf.countdown}s 后重发` : "获取验证码"}
                </button>
              </div>
            `}

            <button class="neo-btn yellow full" style="margin-top:6px" data-submit-login="1">${state.user.loggedIn ? "切换或更新账号" : "登录 / 注册"}</button>
          </div>

          <div class="login-agree-row">
            <button class="login-checkbox ${lf.agreed ? "checked" : ""}" data-toggle-agree="1" aria-label="同意用户协议和隐私政策">
              ${lf.agreed ? ns.icon("check", 11) : ""}
            </button>
            <span>
              <button style="color:#74736B" data-toggle-agree="1">我已阅读并同意</button>
              <button style="color:#68551D;font-weight:700" data-legal-doc="terms">《用户协议》</button>
              <span>和</span>
              <button style="color:#68551D;font-weight:700" data-legal-doc="privacy">《隐私政策》</button>
            </span>
          </div>

          <div class="login-divider">其他登录方式</div>

          <div class="login-alt-grid">
            <button class="login-alt-btn" data-toggle-login-mode="1">
              ${ns.icon("lock", 18)}
              <span>${isPwd ? "验证码登录" : "密码登录"}</span>
            </button>
            <button class="login-alt-btn" data-wechat-login="1">
              ${ns.icon("chat", 18)}
              <span>微信登录</span>
            </button>
          </div>

          <div style="text-align:center;font-size:11px;color:#74736B;margin-top:18px">
            未注册的手机号验证后将自动创建账号
          </div>
        </div>
      `;
    }
    return subHeader("页面") + `<div class="screen-pad"><div class="neo-card" style="padding:20px">敬请期待</div></div>`;
  };
})(window.SharkApp);
