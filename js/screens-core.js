window.SharkApp = window.SharkApp || {};
(function (ns) {
  function findCatMeta(type, name) {
    const expList = ns.EXPENSE_CATEGORIES.concat((ns.store && ns.store.state.customCategories) || []);
    const list = type === "income" ? ns.INCOME_CATEGORIES : expList;
    return list.find(c => c.id === name || c.name === name) || { icon: "more", color: "#FFD43B", pastel: "#FFF5D5" };
  }

  ns.renderBillRow = function (bill, opts = {}) {
    const meta = findCatMeta(bill.type, bill.category);
    const sign = bill.type === "income" ? "+" : "−";
    const amtClass = bill.type === "income" ? "income" : "expense";
    const datePrefix = opts.showDate ? `06月${String(bill.day).padStart(2, "0")}日 ` : "";
    const metaStr = opts.homeStyle
      ? `今天 ${bill.time} · ${bill.category}`
      : `${datePrefix}${bill.time} · ${bill.account}`;

    return `
      <div class="bill-row" data-nav="billDetail" data-bill-id="${bill.id}">
        <div class="bill-row-left">
          <div class="cat-icon-box" style="background:${meta.pastel}">${ns.icon(meta.icon, 20)}</div>
          <div class="bill-info">
            <div class="bill-title">${escapeHtml(bill.title)}</div>
            <div class="bill-meta">${escapeHtml(metaStr)}</div>
          </div>
        </div>
        <div class="bill-amount ${amtClass}">${sign}${ns.store.formatMoney(bill.amount)}</div>
      </div>
    `;
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  ns.escapeHtml = escapeHtml;

  // 1. Home Screen (7:2)
  ns.renderHome = function (state, metrics) {
    const monthObj = ns.MONTHS.find(m => m.key === state.monthKey) || ns.MONTHS[0];
    const recent = metrics.monthBills.slice(0, 3);
    const day18Sum = metrics.dayExpenseTotals[18] || 0;
    const day18Count = metrics.monthBills.filter(b => b.day === 18 && b.type === "expense").length;

    return `
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">鲨鱼记账</h1>
          ${ns.icon("孟菲斯 · 斜线与圆点", 48)}
        </div>
        <button class="status-pill" data-nav="analytics" data-analytics="reconcile">
          <span class="dot green"></span>
          <span>${monthObj.short}记账中</span>
        </button>
      </header>

      <div class="screen-pad with-nav">
        <section class="neo-card yellow" style="padding:15px 16px">
          <div class="hero-decor-circle"></div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
            <div style="min-width:0;flex:1">
              <button class="month-trigger" data-modal="month">
                <span>${monthObj.label}</span>
                ${ns.icon("chev-down", 12)}
              </button>
              <div style="font-size:11px;color:#292735;margin-top:4px">本月支出</div>
              <div class="hero-amount">¥ ${ns.store.formatMoney(metrics.totalExpense)}</div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer" data-nav="analytics">
              <div class="mascot-sticker tilted">${ns.icon("shark-mascot-stylized", 40)}</div>
              <span class="mascot-bubble">稳住能省!</span>
            </div>
          </div>
          <div class="hero-subline num-font">
            <span>收入 &nbsp;¥${ns.store.formatMoney(metrics.totalIncome)}</span>
            <span>结余 &nbsp;¥${ns.store.formatMoney(metrics.balance)}</span>
          </div>
        </section>

        <section class="neo-card" style="padding:14px 16px;margin-top:16px">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">
            <div>
              <h2 style="margin:0;font-size:16px;font-weight:800">钱都花哪儿了</h2>
              <p style="margin:3px 0 0;font-size:11px;color:#74736B">点击分类，查看当月记账明细</p>
            </div>
            <span class="status-pill cream" style="font-size:10px;padding:3px 8px">随账单实时联动</span>
          </div>
          <div class="radar-wrapper" style="margin:8px 0 6px">
            ${ns.renderRadarChart(metrics)}
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;padding-top:8px;border-top:1px solid var(--line-soft)">
            <span style="font-size:11px;color:#74736B">共 ${metrics.monthBills.length} 笔已核对账单</span>
            <button class="neo-btn yellow" style="padding:5px 11px;font-size:11px;border-radius:99px" data-nav="analytics">
              图表分析 ${ns.icon("chev-right", 12)}
            </button>
          </div>
        </section>

        <div class="section-row">
          <h2 class="section-title">最近录入</h2>
          <button class="section-action" data-nav="bills" data-tab="bills">
            查看全部 ${ns.icon("chev-right", 12)}
          </button>
        </div>

        <section class="neo-card">
          ${recent.map(b => ns.renderBillRow(b, { showDate: b.day !== 18, homeStyle: b.day === 18 })).join("")}
        </section>

        <section class="neo-card dark interactive" style="margin-top:14px;padding:12px 14px;display:flex;align-items:center;gap:12px" data-nav="dayDetail" data-day="18">
          <div class="mascot-sticker tilted-left" style="width:44px;height:44px">${ns.icon("shark-mascot-stylized", 32)}</div>
          <div style="min-width:0;flex:1">
            <div style="font-size:12.5px;font-weight:800;color:#FFD43B">小鲨鱼日报 · 今日消费提醒</div>
            <div style="font-size:11px;color:#FFFDF1;opacity:0.9;margin-top:3px">6月18日已记 ${day18Count} 笔 ¥${ns.store.formatMoney(day18Sum, false)}，剩余预算 ¥${ns.store.formatMoney(metrics.remainingBudget, false)}</div>
          </div>
        </section>
      </div>
    `;
  };

  // 2. Bills Calendar & List View (7:40 & 208:127)
  ns.renderBills = function (state, metrics, isListMode) {
    const monthObj = ns.MONTHS.find(m => m.key === state.monthKey) || ns.MONTHS[0];
    const recent10 = metrics.monthBills.filter(b => b.day >= 12 && b.day <= 17 && b.type === "expense");
    const recent10Sum = recent10.reduce((s, b) => s + b.amount, 0);
    const daySelectedBills = metrics.monthBills.filter(b => b.day === state.selectedDay);
    const daySelectedSpend = metrics.dayExpenseTotals[state.selectedDay] || 0;

    // Group bills by day for List Mode
    const byDay = {};
    metrics.monthBills.forEach(b => {
      if (!byDay[b.day]) byDay[b.day] = [];
      byDay[b.day].push(b);
    });
    const sortedDays = Object.keys(byDay).map(Number).sort((a, b) => b - a);

    // Calendar grid cells (Monday start)
    const blanks = Array.from({ length: monthObj.firstWeekday }, () => `<div></div>`).join("");
    const dayCells = [];
    for (let d = 1; d <= monthObj.daysInMonth; d++) {
      const spend = metrics.dayExpenseTotals[d] || 0;
      const isFuture = d > 18 && spend === 0;
      const cls = isFuture
        ? "future"
        : spend > state.dailyBudget
          ? "over-budget"
          : spend > 0
            ? "normal-spend"
            : "zero-spend";
      const selCls = d === state.selectedDay ? "selected" : "";
      const amtLabel = isFuture ? "—" : "¥" + Math.round(spend);
      dayCells.push(`
        <button class="cal-cell active ${cls} ${selCls}" data-select-day="${d}">
          <span class="cal-day-num">${d}</span>
          <span class="cal-day-amt">${amtLabel}</span>
        </button>
      `);
    }

    return `
      <header class="page-header">
        <div class="header-left">
          ${isListMode ? `<button class="back-btn" data-nav="bills" data-tab="bills">${ns.icon("chev-left", 15)}返回</button>` : ""}
          <h1 class="page-title${isListMode ? " sub" : ""}">我的账单</h1>
          ${ns.icon("孟菲斯 · 斜线与圆点", 46)}
        </div>
        <button class="icon-square-btn" data-nav="billSearch" aria-label="搜索账单">
          ${ns.icon("search", 19)}
        </button>
      </header>

      <div class="screen-pad with-nav">
        <div style="display:flex;align-items:center;justify-content:space-between;margin:4px 0 12px">
          <button class="month-trigger" style="font-size:16px;font-weight:800" data-modal="month">
            <span>${monthObj.label}</span>
            ${ns.icon("chev-down", 13)}
          </button>
          <div class="view-toggle">
            <button class="${!isListMode ? "active" : ""}" data-nav="bills" data-tab="bills">日历</button>
            <button class="${isListMode ? "active" : ""}" data-nav="billList">列表</button>
          </div>
        </div>

        <section class="neo-card" style="padding:10px 12px;display:grid;grid-template-columns:1fr 1px 1fr;gap:10px;align-items:center">
          <div style="background:rgba(255,227,214,0.65);border-radius:10px;padding:8px 10px">
            <div style="font-size:11px;font-weight:700">本月支出</div>
            <div class="num-font" style="font-size:20px;font-weight:800;margin-top:2px">${ns.store.formatMoney(metrics.totalExpense)}</div>
          </div>
          <div style="background:var(--line-soft);height:42px"></div>
          <div style="background:rgba(255,234,165,0.55);border-radius:10px;padding:8px 10px">
            <div style="font-size:11px;font-weight:700">本月收入</div>
            <div class="num-font" style="font-size:20px;font-weight:800;color:#967615;margin-top:2px">${ns.store.formatMoney(metrics.totalIncome)}</div>
          </div>
        </section>

        ${!isListMode ? `
          <section class="neo-card" style="padding:12px 12px 10px;margin-top:12px">
            <div class="cal-weekdays"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div>
            <div class="cal-grid">${blanks}${dayCells.join("")}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-top:10px;padding-top:8px;border-top:1px solid var(--line-soft);font-size:11px">
              <div style="display:flex;align-items:center;gap:8px">
                <span style="display:inline-flex;align-items:center;gap:4px"><span style="width:9px;height:9px;border-radius:3px;background:#FFE0CE;border:1px solid #23202E"></span>超预算 · ${metrics.overBudgetDays}天</span>
                <span style="display:inline-flex;align-items:center;gap:4px"><span style="width:9px;height:9px;border-radius:3px;background:#FFD43B;border:1px solid #23202E"></span>已选中 ${state.selectedDay}日</span>
              </div>
              <button class="section-action" data-modal="dailyBudget">每日预算 ¥${state.dailyBudget} ›</button>
            </div>
          </section>

          <div class="section-row">
            <h2 class="section-title">06月${String(state.selectedDay).padStart(2, "0")}日 明细</h2>
            <button class="section-action" data-nav="dayDetail" data-day="${state.selectedDay}">
              支出 ¥${ns.store.formatMoney(daySelectedSpend)} ${ns.icon("chev-right", 12)}
            </button>
          </div>
          <section class="neo-card">
            ${daySelectedBills.length
              ? daySelectedBills.map(b => ns.renderBillRow(b)).join("")
              : `<div style="padding:18px;text-align:center;font-size:12px;color:#74736B">当日暂无收支记录</div>`}
          </section>

          <div class="section-row">
            <h2 class="section-title">近期账单明细 · 06.12–06.17</h2>
            <span style="font-size:11px;color:#74736B;font-weight:600">${recent10.length}笔 · 合计 ¥${ns.store.formatMoney(recent10Sum)}</span>
          </div>
          <section class="neo-card">
            ${recent10.map(b => ns.renderBillRow(b, { showDate: true })).join("")}
          </section>

          <section class="neo-card mint" style="margin-top:12px;padding:11px 14px;display:flex;align-items:center;justify-content:space-between;cursor:pointer" data-nav="analytics" data-analytics="reconcile">
            <span style="font-size:12px;font-weight:700">6月全部 ${metrics.monthBills.length} 笔账单已与月历 100% 核对平账</span>
            ${ns.icon("chev-right", 14)}
          </section>
        ` : `
          <div style="margin-top:12px;display:flex;flex-direction:column;gap:10px">
            ${sortedDays.map(day => {
              const items = byDay[day];
              const exp = items.filter(x => x.type === "expense").reduce((s, x) => s + x.amount, 0);
              const inc = items.filter(x => x.type === "income").reduce((s, x) => s + x.amount, 0);
              return `
                <section class="neo-card">
                  <div style="padding:9px 14px;background:var(--bg-cream);border-bottom:1px solid var(--line-soft);display:flex;justify-content:space-between;font-size:12px;font-weight:700">
                    <span>06月${String(day).padStart(2, "0")}日</span>
                    <span class="num-font" style="color:var(--brand-coral)">
                      ${exp > 0 ? "支出 ¥" + ns.store.formatMoney(exp) : ""}
                      ${inc > 0 ? (exp > 0 ? " · " : "") + "收入 +¥" + ns.store.formatMoney(inc) : ""}
                    </span>
                  </div>
                  ${items.map(b => ns.renderBillRow(b)).join("")}
                </section>
              `;
            }).join("")}
          </div>
        `}
      </div>
    `;
  };

  // 3. Quick Add Screen (7:77) with initial 0, auto-repositioning blinking cursor, and Above-Keyboard Pre-Calc Dock
  ns.renderQuickAdd = function (state) {
    const d = state.draft;
    const isExp = d.type === "expense";
    const cats = isExp ? ns.EXPENSE_CATEGORIES.concat(state.customCategories || []) : ns.INCOME_CATEGORIES;
    const dateLabel = `06月${String(d.day).padStart(2, "0")}日` + (d.day === 18 ? " · 今天" : "");

    return `
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">记一笔</h1>
          ${ns.icon("孟菲斯 · 斜线与圆点", 48)}
        </div>
        <button style="font-size:13px;color:#74736B;font-weight:600" data-go-back="1">取消</button>
      </header>

      <div class="screen-pad" style="padding-bottom:${d.keyboardOpen ? "12px" : "24px"}">
        <div style="background:var(--bg-butter);border:1.5px solid var(--ink-border);border-radius:12px;box-shadow:var(--shadow-sm);padding:3px;display:grid;grid-template-columns:1fr 1fr;gap:4px">
          <button data-draft-type="expense" style="height:33px;border-radius:8px;font-size:13px;font-weight:800;${isExp ? "background:var(--brand-yellow);border:1.5px solid var(--ink-border)" : "color:var(--ink-muted)"}">支出</button>
          <button data-draft-type="income" style="height:33px;border-radius:8px;font-size:13px;font-weight:800;${!isExp ? "background:var(--brand-yellow);border:1.5px solid var(--ink-border)" : "color:var(--ink-muted)"}">收入</button>
        </div>

        <div class="amount-display-area ${d.keyboardOpen ? "focused" : ""}" data-open-kp="1" role="button" tabindex="0" aria-label="点击输入金额">
          <div class="amount-label-row">
            <span>输入金额</span>
            <span>${d.keyboardOpen ? "点击键盘完成入账" : "点击数字区唤起计算键盘"}</span>
          </div>
          <div class="amount-value-row">
            <div class="amount-hug-group" id="amount-hug-group">
              <span class="amount-yen">¥</span>
              <span class="amount-digits" id="amount-digits-text">${escapeHtml(d.text)}</span>
              ${d.keyboardOpen ? `<span class="blink-cursor" id="amount-cursor" aria-hidden="true"></span>` : ""}
            </div>
            <span style="font-size:11px;color:#74736B">人民币 CNY</span>
          </div>
        </div>

        <div class="category-grid-8" style="${!isExp ? "grid-template-columns:repeat(4,1fr)" : ""}">
          ${cats.map(c => `
            <button class="cat-choice-btn ${d.category === c.id ? "active" : ""}" data-draft-cat="${c.id}">
              <div class="cat-icon-box lg">${ns.icon(c.icon, 22)}</div>
              <span>${c.name}</span>
            </button>
          `).join("")}
        </div>

        <button class="neo-card interactive" style="width:100%;padding:10px 13px;display:flex;align-items:center;gap:9px;text-align:left" data-modal="note">
          ${ns.icon("note", 18)}
          <span style="font-size:13px;color:${d.note ? "#282824" : "#74736B"};font-weight:600;flex:1">${escapeHtml(d.note || "添加备注...")}</span>
          <span style="font-size:11px;color:#967615">编辑 ›</span>
        </button>

        <div class="quick-meta-row">
          <button class="chip-btn" data-modal="date">${dateLabel}</button>
          <button class="chip-btn" data-modal="account">${escapeHtml(d.account)} ⌄</button>
          <button style="font-size:12px;font-weight:700;color:#967615;margin-left:auto" data-keep-add="1">再记一笔</button>
        </div>

        ${!d.keyboardOpen ? `
          <div style="margin-top:12px">
            <div style="font-size:11.5px;font-weight:700;margin-bottom:8px">贴个记账心情</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">
              ${ns.MOOD_TAGS.map(m => `
                <button class="chip-btn ${d.mood === m.id ? "selected" : ""}" style="padding:4px 10px;font-size:11px;background:${d.mood === m.id ? m.bg : "#FFFFFF"}" data-draft-mood="${m.id}">
                  <span class="dot" style="background:${m.bg}"></span>${m.id}
                </button>
              `).join("")}
            </div>

            <div class="neo-card cream" style="padding:12px 14px;display:flex;align-items:center;gap:12px;margin-bottom:14px">
              <div class="mascot-sticker yellow" style="width:46px;height:46px;background:var(--brand-yellow)">${ns.icon("shark-mascot-stylized", 34)}</div>
              <div style="font-size:11.5px;line-height:1.45">
                <div style="font-weight:800;font-size:12.5px">小鲨鱼：每一笔都算数！</div>
                <div style="color:#74736B">记完这笔就能实时同步到首页雷达图与预算轨迹~</div>
              </div>
            </div>

            <button class="neo-btn yellow full" data-commit-bill="1">确认记账</button>
            <div style="text-align:center;font-size:11px;color:#74736B;margin-top:10px">点击金额展开键盘，上方实时预运算，点完成入账</div>
          </div>
        ` : ""}
      </div>
    `;
  };

  ns.renderQuickKeypad = function (state) {
    const d = state.draft;
    if (!d.keyboardOpen) return "";
    return `
      <div class="calc-dock">
        <div class="precalc-row">
          <div class="precalc-card">
            <div class="precalc-sub">键盘预运算 · 点完成输入账单</div>
            <div class="precalc-main">
              <span class="precalc-expr">${escapeHtml(d.kpExprText)}</span>
              <span class="precalc-res">${escapeHtml(d.kpPreviewText)}</span>
            </div>
          </div>
          <button class="collapse-kp-btn" data-kp="close">收起 ${ns.icon("chev-down", 12)}</button>
        </div>
        <div class="keypad-sheet">
          <button class="kp-key op" data-kp="/">÷</button>
          <button class="kp-key op" data-kp="*">×</button>
          <button class="kp-key op" data-kp="-">−</button>
          <button class="kp-key plus" data-kp="+">＋</button>

          <button class="kp-key" data-kp="1">1</button>
          <button class="kp-key" data-kp="2">2</button>
          <button class="kp-key" data-kp="3">3</button>
          <button class="kp-key clear" data-kp="clear">清空</button>

          <button class="kp-key" data-kp="4">4</button>
          <button class="kp-key" data-kp="5">5</button>
          <button class="kp-key" data-kp="6">6</button>
          <button class="kp-key eq" data-kp="=">＝</button>

          <button class="kp-key" data-kp="7">7</button>
          <button class="kp-key" data-kp="8">8</button>
          <button class="kp-key" data-kp="9">9</button>
          <button class="kp-key done" data-kp="done"><span>完成</span>${ns.icon("check", 20)}</button>

          <button class="kp-key" data-kp=".">.</button>
          <button class="kp-key" data-kp="0">0</button>
          <button class="kp-key dz" data-kp="00">00</button>
        </div>
      </div>
    `;
  };

  // 4. Budget Plan Screen (7:112) with Stylized Donut Chart (214:43)
  ns.renderBudget = function (state, metrics) {
    const pct = metrics.usedPct;
    const pctText = pct.toFixed(1) + "%";
    const statusText = pct >= 80 ? "注意超支风险 · ≥80%" : pct >= 60 ? "留意支出 · 60–80%" : "控制良好 · <60%";

    const catColors = {
      "餐饮": "#FF6B4A",
      "居家": "#FFA687",
      "服饰": "#9EE5D1",
      "交通": "#C9BAFA",
      "其他": "#FFAFCC",
      "医疗": "#FFD43B"
    };
    const catIcons = { "餐饮": "food", "居家": "home", "服饰": "shirt", "交通": "bus", "其他": "more", "医疗": "med" };

    const slices = [
      { label: "餐饮", value: metrics.radarTotals["餐饮"], color: "#FF6B4A", category: "餐饮" },
      { label: "居家", value: metrics.radarTotals["居家"], color: "#FFA687", category: "居家" },
      { label: "服饰", value: metrics.radarTotals["服饰"], color: "#9EE5D1", category: "服饰" },
      { label: "交通", value: metrics.radarTotals["交通"], color: "#C9BAFA", category: "交通" },
      { label: "其他", value: metrics.radarTotals["其他"], color: "#FFAFCC", category: "其他" },
      { label: "医疗", value: metrics.radarTotals["医疗"], color: "#C1F2E4", category: "医疗" },
      { label: "剩余可用", value: metrics.remainingBudget, color: "#FFFCF1" }
    ];

    const foodSpend = metrics.radarTotals["餐饮"] || 0;
    const foodCap = state.categoryBudgets["餐饮"] || 2500;
    const foodRatio = foodCap > 0 ? ((foodSpend / foodCap) * 100).toFixed(1) : "0.0";

    return `
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">预算计划</h1>
          ${ns.icon("孟菲斯 · 斜线与圆点", 48)}
        </div>
        <span class="status-pill coral">
          <span class="dot"></span>
          <span>已用 ${pctText}</span>
        </span>
      </header>

      <div class="screen-pad with-nav">
        <section class="neo-card yellow" style="padding:15px 16px">
          <div class="hero-decor-circle bottom-left"></div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;position:relative;z-index:2">
            <div style="min-width:0;flex:1">
              <div style="font-size:12px;font-weight:700">6月 · 还可以花</div>
              <div class="num-font" style="font-size:29px;font-weight:800;margin:4px 0">¥ ${ns.store.formatMoney(metrics.remainingBudget, false)}</div>
              <div style="font-size:11.5px;color:#292735">总预算 ¥${ns.store.formatMoney(state.monthlyBudget, false)}</div>
            </div>
            <div style="position:relative;z-index:1;flex-shrink:0">
              ${ns.renderDonutChart(slices, "已用", pctText, 110)}
            </div>
          </div>
          <div style="height:1px;background:#E4BD3B;margin:12px 0 10px;position:relative;z-index:2"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:end;position:relative;z-index:6">
            <div style="position:relative;z-index:6">
              <div style="font-size:11px;color:#292735">剩余 ${metrics.remainingDays} 天</div>
              <div style="font-size:11px;font-weight:700;margin-top:4px">${statusText}</div>
            </div>
            <div style="position:relative;z-index:8;text-align:right">
              <div style="font-size:11px;color:#292735">日均可花</div>
              <div class="num-font" style="font-size:20px;font-weight:800;margin-top:2px">¥${ns.store.formatMoney(metrics.dailyAllowance)}</div>
            </div>
          </div>
        </section>

        <section class="neo-card interactive" style="margin-top:12px;padding:12px 15px" data-nav="budgetManage">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <strong style="font-size:14.5px">每月预算</strong>
            <div style="display:flex;align-items:center;gap:8px">
              <span style="font-size:13px;font-weight:700">总预算 ¥${ns.store.formatMoney(state.monthlyBudget, false)}</span>
              <span class="section-action">查看 ${ns.icon("chev-right", 12)}</span>
            </div>
          </div>
          <div style="font-size:11px;color:#74736B;margin-top:4px">设置月度总额 · 管理每日预算</div>
        </section>

        <div class="section-row">
          <h2 class="section-title">分类预算</h2>
          <span style="font-size:11.5px;color:#74736B">点击分类可调额度</span>
        </div>

        <section class="neo-card" style="padding:10px 14px">
          ${ns.BUDGET_CATEGORIES.map((cat, idx) => {
            const spent = metrics.radarTotals[cat] || 0;
            const cap = state.categoryBudgets[cat] || 0;
            const fillPct = cap > 0 ? Math.min(100, (spent / cap) * 100) : 0;
            const animate = !!ns.shouldAnimateCharts;
            const barCls = animate ? "budget-bar-fill anim-bar-x" : "budget-bar-fill";
            const delay = animate ? `;--d:${idx * 85}ms` : "";
            return `
              <button style="width:100%;display:flex;align-items:center;gap:12px;padding:9px 0;text-align:left" data-modal="catBudget" data-cat="${cat}">
                <div class="cat-icon-box" style="background:${cat === "餐饮" || cat === "其他" || cat === "医疗" ? "#FFD43B" : cat === "居家" ? "#FFF5D5" : cat === "服饰" ? "#E4F9F2" : "#EFEAFF"}">
                  ${ns.icon(catIcons[cat], 20)}
                </div>
                <div style="flex:1;min-width:0">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
                    <span style="font-size:13px;font-weight:700">${cat}</span>
                    <span class="num-font" style="font-size:11.5px;color:#74736B">${cap > 0 ? `¥${Math.round(spent)} / ${cap}` : `¥${Math.round(spent)} / 未设置`}</span>
                  </div>
                  ${cap > 0
                    ? `<div class="budget-bar-track"><div class="${barCls}" style="width:${fillPct.toFixed(1)}%;background:${catColors[cat]}${delay}"></div></div>`
                    : `<div style="font-size:11px;color:#74736B">未设置额度，点击设置</div>`}
                </div>
              </button>
            `;
          }).join("")}
        </section>

        <section class="neo-card dark" style="margin-top:12px;padding:12px 14px;display:flex;align-items:center;gap:12px">
          ${ns.icon("alert", 28)}
          <div style="font-size:11.5px;line-height:1.45">
            <div style="font-weight:800;color:#FFD43B;font-size:12.5px">餐饮预算快见底啦 (${foodRatio}%)</div>
            <div style="color:#FFFDF1;opacity:0.9;margin-top:2px">留意分类额度，剩下 ${metrics.remainingDays} 天花得更从容~</div>
          </div>
        </section>
      </div>
    `;
  };

  // 5. Profile Screen (11:129)
  ns.renderProfile = function (state, metrics) {
    const tools = [
      { id: "books", label: "账本管理", icon: "book", bg: "#FFF5D5" },
      { id: "accounts", label: "资产账户", icon: "wallet", bg: "#FFE8DF" },
      { id: "categories", label: "分类管理", icon: "grid", bg: "#EFEAFF" },
      { id: "exportReport", label: "账单导出", icon: "export", bg: "#E4F9F2" }
    ];

    return `
      <header class="page-header">
        <div class="header-left">
          <h1 class="page-title">我的</h1>
          ${ns.icon("孟菲斯 · 斜线与圆点", 48)}
        </div>
        <button class="icon-square-btn" data-nav="settings" aria-label="系统设置">
          ${ns.icon("gear", 20)}
        </button>
      </header>

      <div class="screen-pad with-nav">
        <section class="neo-card yellow interactive" style="padding:16px;display:flex;align-items:center;justify-content:space-between;gap:12px" data-nav="login">
          <div class="hero-decor-circle"></div>
          <div style="display:flex;align-items:center;gap:12px;min-width:0">
            <div class="mascot-sticker">${ns.icon("shark-mascot-stylized", 40)}</div>
            <div style="min-width:0">
              <div style="font-size:18px;font-weight:800;color:#292735">${escapeHtml(state.user.name)}</div>
              <div style="font-size:11.5px;color:#292735;margin-top:3px">${escapeHtml(state.user.subtitle)}</div>
            </div>
          </div>
          ${ns.icon("chev-right", 16)}
        </section>

        <section class="neo-card interactive" style="margin-top:14px;padding:14px 10px;display:grid;grid-template-columns:1fr 1px 1fr 1px 1fr;text-align:center;align-items:center" data-nav="bills" data-tab="bills">
          <div>
            <div class="num-font" style="font-size:16px;font-weight:800">${metrics.usedPct.toFixed(1)}%</div>
            <div style="font-size:11px;color:#74736B;margin-top:4px">预算已用</div>
          </div>
          <div style="background:var(--line-soft);height:36px"></div>
          <div>
            <div class="num-font" style="font-size:16px;font-weight:800">${metrics.monthBills.length} 笔</div>
            <div style="font-size:11px;color:#74736B;margin-top:4px">已核对账单</div>
          </div>
          <div style="background:var(--line-soft);height:36px"></div>
          <div>
            <div class="num-font" style="font-size:18px;font-weight:800">${ns.store.formatMoney(metrics.balance, false)}</div>
            <div style="font-size:11px;color:#74736B;margin-top:4px">本月结余 / 元</div>
          </div>
        </section>

        <div class="section-row">
          <h2 class="section-title">我的工具</h2>
        </div>
        <div class="tools-grid-4">
          ${tools.map(t => `
            <button class="tool-tile" data-nav="${t.id}">
              <div class="cat-icon-box" style="background:${t.bg}">${ns.icon(t.icon, 20)}</div>
              <span>${t.label}</span>
            </button>
          `).join("")}
        </div>

        <section class="neo-card" style="margin-top:14px">
          <button class="settings-row" style="width:100%" data-nav="cloudBackup">
            <span class="settings-row-left">${ns.icon("cloud", 19)}<span>云端备份</span></span>
            <span class="settings-row-right"><span>${state.user.loggedIn ? (state.settings.cloudSync ? "已同步" : "未开启") : "未登录"}</span>${ns.icon("chev-right", 13)}</span>
          </button>
          <button class="settings-row" style="width:100%" data-modal="reminder">
            <span class="settings-row-left">${ns.icon("bell", 19)}<span>每日记账提醒</span></span>
            <span class="settings-row-right"><span>${state.settings.reminderEnabled ? state.settings.reminderTime : "已关闭"}</span>${ns.icon("chev-right", 13)}</span>
          </button>
          <button class="settings-row" style="width:100%" data-nav="help">
            <span class="settings-row-left">${ns.icon("help", 19)}<span>帮助与反馈</span></span>
            <span class="settings-row-right">${ns.icon("chev-right", 13)}</span>
          </button>
          <button class="settings-row" style="width:100%" data-nav="privacy">
            <span class="settings-row-left">${ns.icon("shield", 19)}<span>隐私与安全</span></span>
            <span class="settings-row-right">${ns.icon("chev-right", 13)}</span>
          </button>
        </section>

        <section class="neo-card dark interactive" style="margin-top:14px;padding:12px 14px;display:flex;align-items:center;gap:12px" data-nav="analytics" data-analytics="reconcile">
          <div class="mascot-sticker yellow" style="width:42px;height:42px;background:var(--brand-yellow)">${ns.icon("shark-mascot-stylized", 32)}</div>
          <div style="font-size:11.5px;line-height:1.4">
            <div style="font-weight:800;color:#FFD43B">鲨鱼记账 · 每一笔，都是认真生活</div>
            <div style="color:#FFFDF1;opacity:0.88;margin-top:2px">${metrics.monthBills.length} 笔收支 100% 已对平 · 月结余 ¥${ns.store.formatMoney(metrics.balance, false)}！</div>
          </div>
        </section>
      </div>
    `;
  };
})(window.SharkApp);
