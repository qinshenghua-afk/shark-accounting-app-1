window.SharkApp = window.SharkApp || {};
(function (ns) {
  const ROOT_TABS = new Set(["home", "bills", "budget", "profile"]);

  function renderNav(state) {
    const navEl = document.getElementById("bottom-nav");
    if (!navEl) return;
    if (!ROOT_TABS.has(state.screen)) {
      navEl.classList.add("hidden");
      return;
    }
    navEl.classList.remove("hidden");

    const tabItem = (id, label, iconName) => {
      const active = state.screen === id;
      return `
        <button class="nav-item ${active ? "active" : ""}" data-nav="${id}" data-tab="${id}">
          <span class="nav-icon-wrap">${ns.icon(iconName, 20)}</span>
          <span class="nav-label">${label}</span>
        </button>
      `;
    };

    navEl.innerHTML = `
      ${tabItem("home", "首页", "home-nav")}
      ${tabItem("bills", "账单", "bill")}
      <div class="fab-slot">
        <button class="fab-btn" data-nav="quickAdd" aria-label="快捷记一笔">
          <span class="fab-dot-orbit"></span>
          <span class="fab-plus-inner">${ns.icon("fab-plus-stylized", 32)}</span>
          <span class="fab-sparkle-orbit">${ns.icon("fab-sparkle", 19)}</span>
        </button>
      </div>
      ${tabItem("budget", "预算", "chart")}
      ${tabItem("profile", "我的", "user")}
    `;
  }

  let lastRouteKey = null;

  function renderApp() {
    const state = ns.store.state;
    const metrics = ns.store.getMetrics();
    const root = document.getElementById("app-root");
    const modalRoot = document.getElementById("modal-root");
    if (!root) return;

    const routeKey = state.screen === "analytics"
      ? "analytics:" + state.analyticsTab
      : state.screen;
    ns.shouldAnimateCharts = !state.modal && state.settings.animationsEnabled !== false && routeKey !== lastRouteKey;
    if (routeKey !== lastRouteKey) {
      lastRouteKey = routeKey;
    }

    let html = "";
    switch (state.screen) {
      case "splash": html = ns.renderSplash(state); break;
      case "home": html = ns.renderHome(state, metrics); break;
      case "bills": html = ns.renderBills(state, metrics, false); break;
      case "billList": html = ns.renderBills(state, metrics, true); break;
      case "quickAdd": html = ns.renderQuickAdd(state); break;
      case "budget": html = ns.renderBudget(state, metrics); break;
      case "profile": html = ns.renderProfile(state, metrics); break;
      case "analytics": html = ns.renderAnalytics(state, metrics); break;
      case "categoryBills": html = ns.renderCategoryBills(state, metrics); break;
      case "dayDetail": html = ns.renderDayDetail(state, metrics); break;
      case "billSearch": html = ns.renderBillSearch(state, metrics); break;
      case "billDetail": html = ns.renderBillDetail(state); break;
      case "budgetManage": html = ns.renderBudgetManage(state); break;
      default: html = ns.renderExtraProfileScreen(state, metrics); break;
    }
    root.innerHTML = html;
    ns.shouldAnimateCharts = false;

    const keypadRoot = document.getElementById("keypad-root");
    if (keypadRoot) {
      if (state.screen === "quickAdd" && state.draft.keyboardOpen) {
        keypadRoot.innerHTML = ns.renderQuickKeypad(state);
        keypadRoot.classList.remove("hidden");
      } else {
        keypadRoot.innerHTML = "";
        keypadRoot.classList.add("hidden");
      }
    }

    renderNav(state);

    if (modalRoot) {
      if (state.modal) {
        modalRoot.innerHTML = ns.renderModal(state);
        modalRoot.classList.remove("hidden");
      } else {
        modalRoot.innerHTML = "";
        modalRoot.classList.add("hidden");
      }
    }

    // Bind live Chinese IME-safe search input without recreating the input DOM node
    const searchForm = document.getElementById("bill-search-form");
    const searchLabel = document.getElementById("bill-search-label");
    const searchInput = document.getElementById("bill-search-input");
    const clearSearch = document.getElementById("clear-search-btn");
    const updateSearchResultsOnly = () => {
      const latestMetrics = ns.store.getMetrics();
      const filtered = ns.getFilteredSearchBills(state, latestMetrics);
      const resEl = document.getElementById("bill-search-results");
      const cntEl = document.getElementById("bill-search-count");
      if (resEl) resEl.innerHTML = ns.renderBillSearchResultsHtml(filtered);
      if (cntEl) cntEl.textContent = filtered.length + "笔匹配";
      if (clearSearch) clearSearch.style.display = state.searchQuery ? "" : "none";
    };
    if (searchForm && searchInput) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        state.searchQuery = searchInput.value;
        updateSearchResultsOnly();
        searchInput.blur();
      });
    }
    if (searchLabel && searchInput) {
      searchLabel.addEventListener("click", () => {
        if (document.activeElement !== searchInput) {
          searchInput.focus();
        }
      });
    }
    if (searchInput) {
      let composing = false;
      searchInput.addEventListener("compositionstart", () => {
        composing = true;
      });
      searchInput.addEventListener("compositionend", (e) => {
        composing = false;
        state.searchQuery = e.target.value;
        updateSearchResultsOnly();
      });
      searchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        if (e.isComposing || composing) return;
        updateSearchResultsOnly();
      });
    }
    if (clearSearch) {
      clearSearch.onclick = () => {
        state.searchQuery = "";
        if (searchInput) {
          searchInput.value = "";
          searchInput.focus();
        }
        updateSearchResultsOnly();
      };
    }

    // Keep login form state synced while typing without re-rendering
    const lp = document.getElementById("login-phone");
    if (lp) lp.oninput = (e) => { state.loginForm.phone = e.target.value; };
    const lc = document.getElementById("login-code");
    if (lc) lc.oninput = (e) => { state.loginForm.code = e.target.value; };
    const lpw = document.getElementById("login-pass");
    if (lpw) lpw.oninput = (e) => { state.loginForm.password = e.target.value; };
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Global Event Delegation
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-kp], [data-open-kp], [data-nav], [data-go-back], [data-modal], [data-close-modal], [data-select-day], [data-draft-type], [data-draft-cat], [data-draft-mood], [data-commit-bill], [data-keep-add], [data-analytics-tab], [data-search-filter], [data-pick-month], [data-quick-note], [data-save-note], [data-pick-date], [data-pick-account], [data-quick-budget], [data-budget-key], [data-save-budget], [data-pick-reminder], [data-toggle-reminder], [data-continue-add], [data-view-saved-bills], [data-delete-bill], [data-save-bill], [data-switch-book], [data-create-book], [data-create-cat], [data-legal-doc], [data-submit-feedback], [data-pick-export], [data-run-export], [data-export-csv], [data-sync-cloud], [data-filter-account], [data-cycle-currency], [data-cycle-startday], [data-toggle-setting], [data-reset-demo], [data-skip-splash], [data-replay-splash], [data-autofill-phone], [data-send-code], [data-toggle-agree], [data-toggle-login-mode], [data-wechat-login], [data-logout], [data-submit-login], [data-add-on-day]");
    if (!t) {
      if (e.target.id === "modal-root") ns.store.closeModal();
      return;
    }
    const st = ns.store.state;

    if (t.dataset.kp) return ns.store.pressKeypad(t.dataset.kp);
    if (t.dataset.openKp) return ns.store.openQuickKeyboard();
    if (t.dataset.goBack) return ns.store.goBack();
    if (t.dataset.closeModal) return ns.store.closeModal();
    if (t.dataset.skipSplash) {
      return ns.store.skipSplash(t.dataset.skipSplash === "1" ? null : t.dataset.skipSplash);
    }
    if (t.dataset.replaySplash) {
      return ns.store.startSplash();
    }

    if (t.dataset.nav) {
      const targetScreen = t.dataset.nav;
      ns.store.navigate(targetScreen, {
        tab: t.dataset.tab,
        category: t.dataset.cat,
        day: t.dataset.day ? Number(t.dataset.day) : undefined,
        billId: t.dataset.billId,
        analyticsTab: t.dataset.analytics
      });
      if (targetScreen === "billSearch") {
        document.getElementById("bill-search-input")?.focus();
      }
      return;
    }
    if (t.dataset.selectDay) {
      st.selectedDay = Number(t.dataset.selectDay);
      return ns.store.notify();
    }
    if (t.dataset.addOnDay) {
      st.draft.day = Number(t.dataset.addOnDay);
      return ns.store.navigate("quickAdd");
    }
    if (t.dataset.draftType) {
      st.draft.type = t.dataset.draftType;
      st.draft.category = st.draft.type === "income" ? "工资" : "餐饮";
      return ns.store.notify();
    }
    if (t.dataset.draftCat) {
      st.draft.category = t.dataset.draftCat;
      return ns.store.notify();
    }
    if (t.dataset.draftMood) {
      st.draft.mood = t.dataset.draftMood;
      return ns.store.notify();
    }
    if (t.dataset.commitBill) return ns.store.commitDraftBill(false);
    if (t.dataset.keepAdd) return ns.store.commitDraftBill(true);
    if (t.dataset.analyticsTab) {
      st.analyticsTab = t.dataset.analyticsTab;
      return ns.store.notify();
    }
    if (t.dataset.searchFilter) {
      st.searchFilter = t.dataset.searchFilter;
      return ns.store.notify();
    }
    if (t.dataset.modal) return ns.store.openModal(t.dataset.modal, t.dataset.cat);

    if (t.dataset.pickMonth) {
      st.monthKey = t.dataset.pickMonth;
      ns.store.closeModal();
      return;
    }
    if (t.dataset.quickNote) {
      const inp = document.getElementById("modal-note-input");
      if (inp) inp.value = t.dataset.quickNote;
      return;
    }
    if (t.dataset.saveNote) {
      const inp = document.getElementById("modal-note-input");
      st.draft.note = inp ? inp.value : "";
      ns.store.closeModal();
      return;
    }
    if (t.dataset.pickDate) {
      st.draft.day = Number(t.dataset.pickDate);
      ns.store.closeModal();
      return;
    }
    if (t.dataset.pickAccount) {
      st.draft.account = t.dataset.pickAccount;
      ns.store.closeModal();
      return;
    }
    if (t.dataset.quickBudget) {
      const inp = document.getElementById("modal-budget-input");
      if (inp) inp.value = t.dataset.quickBudget;
      return;
    }
    if (t.dataset.budgetKey) {
      const inp = document.getElementById("modal-budget-input");
      if (!inp) return;
      const key = t.dataset.budgetKey;
      let valStr = String(inp.value || "0").replace(/[^\d]/g, "");
      if (key === "clear") valStr = "0";
      else if (key === "back") valStr = valStr.length > 1 ? valStr.slice(0, -1) : "0";
      else valStr = valStr === "0" ? key : (valStr + key).slice(0, 6);
      inp.value = valStr;
      return;
    }
    if (t.dataset.saveBudget) {
      const inp = document.getElementById("modal-budget-input");
      const val = Math.max(0, Math.round(Number(inp?.value || 0)));
      if (t.dataset.saveBudget === "dailyBudget") st.dailyBudget = val || 200;
      else if (t.dataset.saveBudget === "monthlyBudget") st.monthlyBudget = val || 8000;
      else if (t.dataset.saveBudget === "catBudget" && t.dataset.cat) st.categoryBudgets[t.dataset.cat] = val;
      ns.store.showToast("预算设置已更新");
      ns.store.closeModal();
      return;
    }
    if (t.dataset.pickReminder) {
      st.settings.reminderTime = t.dataset.pickReminder;
      st.settings.reminderEnabled = true;
      ns.store.showToast("每日提醒时间设为 " + t.dataset.pickReminder);
      ns.store.closeModal();
      return;
    }
    if (t.dataset.toggleReminder) {
      st.settings.reminderEnabled = !st.settings.reminderEnabled;
      ns.store.closeModal();
      return;
    }
    if (t.dataset.continueAdd) {
      ns.store.closeModal();
      return ns.store.navigate("quickAdd");
    }
    if (t.dataset.viewSavedBills) {
      ns.store.closeModal();
      return ns.store.navigate("bills", { tab: "bills" });
    }
    if (t.dataset.deleteBill) return ns.store.deleteBill(t.dataset.deleteBill);
    if (t.dataset.saveBill) {
      const title = document.getElementById("edit-bill-title")?.value.trim();
      const amount = Math.max(0.01, Number(document.getElementById("edit-bill-amount")?.value || 0));
      const account = document.getElementById("edit-bill-account")?.value;
      ns.store.updateBill(t.dataset.saveBill, { title, amount, account });
      return ns.store.goBack();
    }
    if (t.dataset.switchBook) {
      st.books.forEach(b => { b.active = b.id === t.dataset.switchBook; });
      ns.store.showToast("已切换当前账本");
      return ns.store.notify();
    }
    if (t.dataset.createBook) {
      const name = document.getElementById("new-book-name")?.value;
      const desc = document.getElementById("new-book-desc")?.value;
      return ns.store.addBook(name, desc);
    }
    if (t.dataset.createCat) {
      const name = document.getElementById("new-cat-name")?.value;
      return ns.store.addCustomCategory(name);
    }
    if (t.dataset.legalDoc) {
      return ns.store.openModal("legalDoc", t.dataset.legalDoc);
    }
    if (t.dataset.submitFeedback) {
      const msg = document.getElementById("feedback-input")?.value.trim();
      if (!msg) return ns.store.showToast("请先输入您的建议或问题描述");
      ns.store.showToast("感谢反馈！小鲨鱼已收到您的建议");
      return ns.store.closeModal();
    }
    if (t.dataset.pickExport) {
      st.settings.exportFormat = t.dataset.pickExport;
      return ns.store.notify();
    }
    if (t.dataset.runExport || t.dataset.exportCsv) {
      const fmt = t.dataset.exportCsv ? "CSV" : (st.settings.exportFormat || "XLSX");
      const monthBills = st.bills.filter(b => b.month === st.monthKey);
      const rows = [["日期", "时间", "类型", "分类", "备注", "账户", "金额"]];
      monthBills.forEach(b => rows.push([`${b.month}-${String(b.day).padStart(2, "0")}`, b.time, b.type === "income" ? "收入" : "支出", b.category, b.title, b.account, b.amount]));
      if (fmt === "PDF") {
        const html = `<!doctype html><meta charset="utf-8"><title>鲨鱼记账-${st.monthKey}-核对账单</title><style>body{font-family:sans-serif;padding:24px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #23202E;padding:6px 10px;font-size:12px}th{background:#FFD43B}</style><h2>鲨鱼记账 · ${st.monthKey} 收支核对账单 (${monthBills.length}笔)</h2><table>${rows.map((r, i) => `<tr>${r.map(c => i === 0 ? `<th>${c}</th>` : `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
        downloadFile(`shark-accounting-${st.monthKey}-report.html`, html, "text/html;charset=utf-8;");
        ns.store.showToast("已生成可打印账单报表（可用浏览器另存为 PDF）");
      } else if (fmt === "XLSX") {
        const tsv = "\uFEFF" + rows.map(r => r.join("\t")).join("\n");
        downloadFile(`shark-accounting-${st.monthKey}.xls`, tsv, "application/vnd.ms-excel;charset=utf-8;");
        ns.store.showToast("Excel 账单报表已开始下载");
      } else {
        const csv = "\uFEFF" + rows.map(r => r.join(",")).join("\n");
        downloadFile(`shark-accounting-${st.monthKey}.csv`, csv, "text/csv;charset=utf-8;");
        ns.store.showToast("CSV 账单报表已开始下载");
      }
      return;
    }
    if (t.dataset.syncCloud) {
      st.settings.lastSyncTime = "刚刚 · 已加密同步";
      ns.store.showToast("已将全部账单加密同步至云端");
      return ns.store.notify();
    }
    if (t.dataset.filterAccount) {
      const acc = t.dataset.filterAccount;
      st.searchFilter = acc === "支付宝" ? "alipay" : acc === "微信支付" ? "wechat" : "all";
      st.searchQuery = (acc === "支付宝" || acc === "微信支付") ? "" : acc;
      return ns.store.navigate("billSearch");
    }
    if (t.dataset.cycleCurrency) {
      const list = ["人民币 (CNY ¥)", "美元 (USD $)", "港币 (HKD $)", "日元 (JPY ¥)"];
      const idx = (list.indexOf(st.settings.currency) + 1) % list.length;
      st.settings.currency = list[idx];
      ns.store.showToast("默认货币已切换为 " + list[idx]);
      return ns.store.notify();
    }
    if (t.dataset.cycleStartday) {
      const list = ["每月 1 日", "每月 15 日", "每月 25 日"];
      const idx = (list.indexOf(st.settings.monthStartDay) + 1) % list.length;
      st.settings.monthStartDay = list[idx];
      ns.store.showToast("每月起始日已设为 " + list[idx]);
      return ns.store.notify();
    }
    if (t.dataset.toggleSetting) {
      const k = t.dataset.toggleSetting;
      st.settings[k] = !st.settings[k];
      return ns.store.notify();
    }
    if (t.dataset.resetDemo) return ns.store.resetDemoData();
    if (t.dataset.autofillPhone) {
      st.loginForm.phone = "13800138000";
      st.loginForm.code = "8848";
      st.loginForm.password = "shark2025";
      st.loginForm.agreed = true;
      ns.store.showToast("已自动填入演示手机号、验证码及协议勾选");
      return ns.store.notify();
    }
    if (t.dataset.sendCode) {
      const phoneInp = document.getElementById("login-phone");
      if (phoneInp && phoneInp.value.trim()) st.loginForm.phone = phoneInp.value.trim();
      return ns.store.startSmsCountdown();
    }
    if (t.dataset.toggleAgree) {
      st.loginForm.agreed = !st.loginForm.agreed;
      return ns.store.notify();
    }
    if (t.dataset.toggleLoginMode) {
      st.loginForm.mode = st.loginForm.mode === "sms" ? "password" : "sms";
      return ns.store.notify();
    }
    if (t.dataset.wechatLogin) {
      if (!st.loginForm.agreed) {
        st.loginForm.agreed = true;
      }
      return ns.store.completeLogin("微信用户 · 小鲨鱼", "13800138000");
    }
    if (t.dataset.logout) return ns.store.logout();
    if (t.dataset.submitLogin) {
      const phone = document.getElementById("login-phone")?.value.trim() || st.loginForm.phone || "";
      const code = document.getElementById("login-code")?.value.trim() || st.loginForm.code || "";
      const pass = document.getElementById("login-pass")?.value.trim() || st.loginForm.password || "";
      if (!st.loginForm.agreed) {
        return ns.store.showToast("请先勾选同意《用户协议》和《隐私政策》");
      }
      if (!phone) {
        return ns.store.showToast("请先输入手机号（或点右侧自动填入）");
      }
      if (st.loginForm.mode === "sms" && !code) {
        return ns.store.showToast("请先输入或获取验证码");
      }
      if (st.loginForm.mode === "password" && !pass) {
        return ns.store.showToast("请输入登录密码");
      }
      return ns.store.completeLogin("小鲨鱼用户", phone);
    }
  });

  // Physical Keyboard support when Quick Add keypad is open
  document.addEventListener("keydown", (e) => {
    const st = ns.store.state;
    if (st.screen !== "quickAdd" || !st.draft.keyboardOpen) return;
    const k = e.key;
    if (/^[0-9.]$/.test(k) || ["+", "-", "*", "/"].includes(k)) {
      e.preventDefault();
      ns.store.pressKeypad(k);
    } else if (k === "Enter" || k === "=") {
      e.preventDefault();
      ns.store.pressKeypad(k === "Enter" ? "done" : "=");
    } else if (k === "Escape") {
      e.preventDefault();
      ns.store.pressKeypad("close");
    } else if (k === "Backspace") {
      e.preventDefault();
      ns.store.pressKeypad("clear");
    }
  });

  window.addEventListener("DOMContentLoaded", () => {
    ns.store.subscribe(renderApp);
    if (ns.store.state.screen === "splash") {
      ns.store.startSplash();
    } else {
      renderApp();
    }
  });
})(window.SharkApp);
