window.SharkApp = window.SharkApp || {};
(function (ns) {
  ns.renderModal = function (state) {
    const m = state.modal;
    if (!m) return "";
    const d = state.draft;

    if (m.type === "month") {
      return `
        <div class="modal-card">
          <div class="modal-header"><h3 class="modal-title">切换账期月份</h3><button data-close-modal="1">✕</button></div>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${ns.MONTHS.map(mo => `
              <button class="neo-btn ${mo.key === state.monthKey ? "yellow" : "cream"}" style="height:42px;justify-content:space-between;padding:0 14px" data-pick-month="${mo.key}">
                <span>${mo.label}</span>
                <span style="font-size:11px">${mo.key === "2025-06" ? "32笔账单" : "历史演示"}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `;
    }

    if (m.type === "note") {
      const quickNotes = ["午间能量补给", "一杯燕麦拿铁", "地铁通勤", "周末采购", "朋友聚餐"];
      return `
        <div class="modal-card">
          <div class="modal-header"><h3 class="modal-title">添加备注</h3><button data-close-modal="1">✕</button></div>
          <input id="modal-note-input" class="neo-input" value="${ns.escapeHtml(d.note)}" placeholder="输入消费或收入说明..." />
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 14px">
            ${quickNotes.map(n => `<button class="chip-btn" data-quick-note="${n}">${n}</button>`).join("")}
          </div>
          <button class="neo-btn yellow full" data-save-note="1">确定</button>
        </div>
      `;
    }

    if (m.type === "date") {
      const days = [12, 13, 14, 15, 16, 17, 18];
      return `
        <div class="modal-card">
          <div class="modal-header"><h3 class="modal-title">选择记账日期 (6月)</h3><button data-close-modal="1">✕</button></div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
            ${days.map(day => `
              <button class="neo-btn ${d.day === day ? "yellow" : "cream"}" style="height:40px;font-size:13px" data-pick-date="${day}">06/${day}</button>
            `).join("")}
          </div>
        </div>
      `;
    }

    if (m.type === "account") {
      return `
        <div class="modal-card">
          <div class="modal-header"><h3 class="modal-title">选择支付账户</h3><button data-close-modal="1">✕</button></div>
          <div style="display:flex;flex-direction:column;gap:8px">
            ${ns.ACCOUNTS.map(a => `
              <button class="neo-btn ${d.account === a.id ? "yellow" : "cream"}" style="height:44px;justify-content:space-between;padding:0 14px" data-pick-account="${a.id}">
                <span>${a.name}</span>
                <span style="font-size:11px;color:#74736B">${a.note}</span>
              </button>
            `).join("")}
          </div>
        </div>
      `;
    }

    if (m.type === "dailyBudget" || m.type === "monthlyBudget" || m.type === "catBudget") {
      const isDaily = m.type === "dailyBudget";
      const isCat = m.type === "catBudget";
      const cat = m.payload;
      const curVal = isDaily ? state.dailyBudget : isCat ? (state.categoryBudgets[cat] || 0) : state.monthlyBudget;
      const title = isDaily ? "设置每日预算 (元)" : isCat ? `设置「${cat}」预算 (元)` : "设置每月预算";
      const subLabel = isDaily ? "输入每日预算上限 · 人民币 / 元" : isCat ? `输入「${cat}」每月预算上限 · 元` : "输入每月总预算 · 人民币 / 元";
      return `
        <div class="modal-card">
          <div class="modal-header"><h3 class="modal-title">${title}</h3><button data-close-modal="1">关闭</button></div>
          <div style="font-size:11px;color:#74736B;margin-bottom:4px">${subLabel}</div>
          <input id="modal-budget-input" type="number" class="neo-input num-font" style="text-align:center;font-size:26px;font-weight:800;height:50px" value="${curVal}" />
          <div style="display:flex;gap:6px;margin:10px 0 12px;flex-wrap:wrap">
            ${(isDaily ? [150, 200, 300, 500] : isCat ? [500, 1000, 2000, 3000] : [5000, 8000, 10000]).map(v => `
              <button class="chip-btn num-font" style="flex:1;justify-content:center" data-quick-budget="${v}">¥${v}</button>
            `).join("")}
          </div>
          <div class="modal-numpad">
            ${["1", "2", "3", "4", "5", "6", "7", "8", "9", "清空", "0", "退格"].map(k => `
              <button class="modal-num-key" data-budget-key="${k === "清空" ? "clear" : k === "退格" ? "back" : k}">${k}</button>
            `).join("")}
          </div>
          <button class="neo-btn yellow full" data-save-budget="${m.type}" data-cat="${cat || ""}">保存预算设置</button>
        </div>
      `;
    }

    if (m.type === "newBook") {
      return `
        <div class="modal-card">
          <div class="modal-header"><h3 class="modal-title">新建自定义账本</h3><button data-close-modal="1">✕</button></div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <input id="new-book-name" class="neo-input" placeholder="例如：装修专属账本 / 宠物开支" />
            <input id="new-book-desc" class="neo-input" placeholder="一句话备注用途（可选）" />
            <button class="neo-btn mint full" data-create-book="1">创建并切换使用</button>
          </div>
        </div>
      `;
    }

    if (m.type === "newCategory") {
      return `
        <div class="modal-card">
          <div class="modal-header"><h3 class="modal-title">新增支出分类</h3><button data-close-modal="1">✕</button></div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <input id="new-cat-name" class="neo-input" placeholder="输入分类名称，例如：宠物 / 学习 / 运动" maxlength="6" />
            <button class="neo-btn yellow full" data-create-cat="1">添加分类</button>
          </div>
        </div>
      `;
    }

    if (m.type === "legalDoc") {
      const doc = ns.LEGAL_DOCS[m.payload] || ns.LEGAL_DOCS.terms;
      return `
        <div class="modal-card">
          <div class="modal-header"><h3 class="modal-title">${doc.title}</h3><button data-close-modal="1">✕</button></div>
          <div style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;line-height:1.6;color:#282824;margin-bottom:16px">
            ${doc.lines.map(line => `<div>${line}</div>`).join("")}
          </div>
          <button class="neo-btn yellow full" data-close-modal="1">我已知晓</button>
        </div>
      `;
    }

    if (m.type === "feedback") {
      return `
        <div class="modal-card">
          <div class="modal-header"><h3 class="modal-title">提交问题与建议</h3><button data-close-modal="1">✕</button></div>
          <textarea id="feedback-input" class="neo-input" style="height:86px;padding:10px;resize:none" placeholder="告诉小鲨鱼您期待的功能或遇到的问题..."></textarea>
          <button class="neo-btn yellow full" style="margin-top:12px" data-submit-feedback="1">发送反馈</button>
        </div>
      `;
    }

    if (m.type === "reminder") {
      const times = ["09:00", "12:30", "20:00", "21:00", "22:30"];
      return `
        <div class="modal-card">
          <div class="modal-header"><h3 class="modal-title">每日记账提醒</h3><button data-close-modal="1">✕</button></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
            ${times.map(t => `<button class="neo-btn ${state.settings.reminderTime === t ? "yellow" : "cream"}" style="padding:8px 12px" data-pick-reminder="${t}">${t}</button>`).join("")}
          </div>
          <button class="neo-btn full ${state.settings.reminderEnabled ? "pink" : "mint"}" data-toggle-reminder="1">
            ${state.settings.reminderEnabled ? "关闭每日提醒" : "开启每日提醒"}
          </button>
        </div>
      `;
    }

    if (m.type === "success") {
      const b = m.payload;
      return `
        <div class="modal-card" style="text-align:center">
          <div class="mascot-sticker yellow" style="margin:0 auto 10px;background:var(--brand-yellow)">${ns.icon("shark-mascot-stylized", 38)}</div>
          <h3 class="modal-title">记账成功！</h3>
          <div class="num-font" style="font-size:24px;font-weight:800;color:var(--brand-coral);margin:8px 0 4px">
            ${b.type === "income" ? "+" : "−"}¥${ns.store.formatMoney(b.amount)}
          </div>
          <div style="font-size:12px;color:#74736B;margin-bottom:16px">${ns.escapeHtml(b.category)} · ${ns.escapeHtml(b.account)} · ${ns.escapeHtml(b.title)}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <button class="neo-btn cream" style="height:42px" data-continue-add="1">继续记一笔</button>
            <button class="neo-btn yellow" style="height:42px" data-view-saved-bills="1">查看账单</button>
          </div>
        </div>
      `;
    }
    return "";
  };
})(window.SharkApp);
