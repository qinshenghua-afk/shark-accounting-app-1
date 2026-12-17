window.SharkApp = window.SharkApp || {};
(function (ns) {
  const STORAGE_KEY = "shark_accounting_app_v1";

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function createDefaultState() {
    return {
      screen: "splash", // splash | login | home | bills | billList | quickAdd | budget | budgetManage | profile | analytics | categoryBills | dayDetail | billSearch | billDetail | books | accounts | categories | exportReport | settings | cloudBackup | help | privacy
      history: [],
      activeTab: "home",
      analyticsTab: "trend", // trend | atlas | reconcile
      monthKey: "2025-06",
      selectedDay: 18,
      selectedCategory: "餐饮",
      selectedBillId: null,
      searchQuery: "",
      searchFilter: "all", // all | food | alipay | wechat | large
      bills: clone(ns.INITIAL_BILLS),
      monthlyBudget: 8000,
      dailyBudget: 200,
      categoryBudgets: clone(ns.INITIAL_CATEGORY_BUDGETS),
      books: clone(ns.INITIAL_BOOKS),
      customCategories: [],
      user: {
        loggedIn: false,
        name: "登录 / 注册",
        subtitle: "登录后，账单安全随身",
        phone: ""
      },
      loginForm: {
        mode: "sms", // sms | password
        phone: "",
        code: "",
        password: "",
        agreed: false,
        countdown: 0
      },
      settings: {
        cloudSync: true,
        autoBackup: false,
        reminderEnabled: true,
        reminderTime: "21:00",
        soundFeedback: true,
        hideZeroDays: false,
        appLock: false,
        animationsEnabled: true,
        currency: "人民币 (CNY ¥)",
        monthStartDay: "每月 1 日",
        homeDefaultView: "月度雷达 + 最近录入",
        exportFormat: "XLSX",
        lastSyncTime: "尚未云同步"
      },
      // Quick Add Screen & Keyboard Pre-Calc State (starts at 0!)
      draft: {
        type: "expense",
        cents: 0,
        text: "0",
        category: "餐饮",
        note: "午间能量补给",
        day: 18,
        account: "微信支付",
        mood: "日常续命",
        keyboardOpen: false,
        kpCents: 0,
        kpOperandText: "0",
        kpAccCents: 0,
        kpOp: 0, // 0 none, 1 +, 2 -, 3 *, 4 /
        kpOpSymbol: "",
        kpFresh: true,
        kpDec: 0,
        kpDirty: false,
        kpResultCents: 0,
        kpExprText: "请输入金额或算式",
        kpPreviewText: "= ¥0"
      },
      modal: null // { type: 'month' | 'note' | 'date' | 'account' | 'dailyBudget' | 'monthlyBudget' | 'catBudget' | 'reminder' | 'success', payload?: any }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return Object.assign(base, parsed, {
        screen: "splash",
        history: [],
        loginForm: Object.assign(base.loginForm, { countdown: 0 }),
        settings: Object.assign(base.settings, parsed.settings || {}),
        draft: Object.assign(base.draft, parsed.draft || {}, {
          cents: 0,
          text: "0",
          keyboardOpen: false,
          kpCents: 0,
          kpOperandText: "0",
          kpAccCents: 0,
          kpOp: 0,
          kpOpSymbol: "",
          kpFresh: true,
          kpDec: 0,
          kpDirty: false,
          kpResultCents: 0,
          kpExprText: "请输入金额或算式",
          kpPreviewText: "= ¥0"
        }),
        modal: null
      });
    } catch (e) {
      return createDefaultState();
    }
  }

  const state = loadState();
  const listeners = new Set();

  function saveState() {
    try {
      const toSave = Object.assign({}, state, { history: [], modal: null });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {}
  }

  function notify() {
    saveState();
    listeners.forEach(fn => fn(state));
  }

  function formatMoney(n, withDecimals = true) {
    const val = Number(n) || 0;
    return withDecimals
      ? val.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : val.toLocaleString("zh-CN");
  }

  function centsToText(cents) {
    const clean = Math.round(cents) / 100;
    if (Number.isInteger(clean)) return String(clean);
    return Number(clean.toFixed(2)).toString();
  }

  // Recompute aggregated financial metrics live from bills
  function getMetrics() {
    const monthBills = state.bills.filter(b => b.month === state.monthKey);
    const expenses = monthBills.filter(b => b.type === "expense");
    const incomes = monthBills.filter(b => b.type === "income");

    const totalExpense = expenses.reduce((s, b) => s + b.amount, 0);
    const totalIncome = incomes.reduce((s, b) => s + b.amount, 0);
    const balance = totalIncome - totalExpense;

    const categoryTotals = {};
    ns.EXPENSE_CATEGORIES.forEach(c => { categoryTotals[c.id] = 0; });
    expenses.forEach(b => {
      categoryTotals[b.category] = (categoryTotals[b.category] || 0) + b.amount;
    });

    // Map 6 radar / budget buckets (购物/娱乐 fold into 其他 for 6-axis consistency, or keep clean map)
    const radarTotals = {
      "服饰": categoryTotals["服饰"] || 0,
      "餐饮": categoryTotals["餐饮"] || 0,
      "居家": categoryTotals["居家"] || 0,
      "交通": categoryTotals["交通"] || 0,
      "其他": (categoryTotals["其他"] || 0) + (categoryTotals["购物"] || 0) + (categoryTotals["娱乐"] || 0),
      "医疗": categoryTotals["医疗"] || 0
    };

    const dayExpenseTotals = {};
    const dayIncomeTotals = {};
    for (let d = 1; d <= 31; d++) {
      dayExpenseTotals[d] = 0;
      dayIncomeTotals[d] = 0;
    }
    expenses.forEach(b => { dayExpenseTotals[b.day] += b.amount; });
    incomes.forEach(b => { dayIncomeTotals[b.day] += b.amount; });

    let overBudgetDays = 0;
    for (let d = 1; d <= 30; d++) {
      if (dayExpenseTotals[d] > state.dailyBudget) overBudgetDays++;
    }

    const channelTotals = { "支付宝": 0, "微信支付": 0, "交通卡": 0 };
    const channelCounts = { "支付宝": 0, "微信支付": 0, "交通卡": 0 };
    expenses.forEach(b => {
      if (b.account in channelTotals) {
        channelTotals[b.account] += b.amount;
        channelCounts[b.account] += 1;
      }
    });

    const usedPct = state.monthlyBudget > 0 ? Math.min(999, (totalExpense / state.monthlyBudget) * 100) : 0;
    const remainingBudget = Math.max(0, state.monthlyBudget - totalExpense);
    const remainingDays = 12;
    const dailyAllowance = remainingBudget / remainingDays;

    return {
      monthBills,
      expenses,
      incomes,
      totalExpense,
      totalIncome,
      balance,
      categoryTotals,
      radarTotals,
      dayExpenseTotals,
      dayIncomeTotals,
      overBudgetDays,
      channelTotals,
      channelCounts,
      usedPct,
      remainingBudget,
      remainingDays,
      dailyAllowance
    };
  }

  function showToast(msg) {
    const el = document.getElementById("toast-root");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add("hidden"), 2100);
  }

  // Navigation helpers
  function navigate(screen, opts = {}) {
    if (opts.tab) {
      state.activeTab = opts.tab;
      state.history = [];
    } else if (screen !== state.screen && !opts.replace) {
      state.history.push(state.screen);
    }
    if (opts.category) state.selectedCategory = opts.category;
    if (opts.day) state.selectedDay = opts.day;
    if (opts.billId) state.selectedBillId = opts.billId;
    if (opts.analyticsTab) state.analyticsTab = opts.analyticsTab;

    if (screen === "quickAdd" && opts.resetDraft !== false) {
      state.draft.cents = 0;
      state.draft.text = "0";
      state.draft.keyboardOpen = false;
      state.draft.kpCents = 0;
      state.draft.kpOperandText = "0";
      state.draft.kpAccCents = 0;
      state.draft.kpOp = 0;
      state.draft.kpOpSymbol = "";
      state.draft.kpFresh = true;
      state.draft.kpDec = 0;
      state.draft.kpDirty = false;
      state.draft.kpResultCents = 0;
      state.draft.kpExprText = "请输入金额或算式";
      state.draft.kpPreviewText = "= ¥0";
    }
    state.screen = screen;
    notify();
    const stage = document.getElementById("app-root");
    if (stage) stage.scrollTop = 0;
  }

  function goBack() {
    if (state.modal) {
      state.modal = null;
      notify();
      return;
    }
    const prev = state.history.pop();
    state.screen = prev || state.activeTab || "home";
    notify();
  }

  function openModal(type, payload = null) {
    state.modal = { type, payload };
    notify();
  }

  function closeModal() {
    state.modal = null;
    notify();
  }

  // Keyboard Pre-Calc Engine (starts at 0, updates top draft.text live with pre-calc result!)
  function syncDraftWithPreCalc() {
    const d = state.draft;
    let res = d.kpCents;
    if (d.kpOp !== 0) {
      if (d.kpOp === 1) res = d.kpAccCents + d.kpCents;
      else if (d.kpOp === 2) res = d.kpAccCents - d.kpCents;
      else if (d.kpOp === 3) res = (d.kpAccCents * d.kpCents) / 100;
      else if (d.kpOp === 4) res = d.kpCents > 0 ? (d.kpAccCents * 100) / d.kpCents : d.kpAccCents;
    }
    d.kpResultCents = Math.round(res);

    if (d.kpOp === 0) {
      d.kpExprText = d.kpOperandText;
    } else if (d.kpFresh) {
      d.kpResultCents = d.kpAccCents;
      d.kpExprText = centsToText(d.kpAccCents) + " " + d.kpOpSymbol;
    } else {
      d.kpExprText = centsToText(d.kpAccCents) + " " + d.kpOpSymbol + " " + d.kpOperandText;
    }

    const resText = (d.kpOp === 0 && d.kpDec === 1) ? d.kpOperandText : centsToText(d.kpResultCents);
    d.kpPreviewText = "= ¥" + resText;

    // Top 输入金额 tracks live pre-calc result!
    d.cents = d.kpResultCents;
    d.text = resText;
  }

  function openQuickKeyboard() {
    const d = state.draft;
    d.keyboardOpen = true;
    d.kpCents = d.cents;
    d.kpOperandText = d.text;
    d.kpAccCents = 0;
    d.kpOp = 0;
    d.kpOpSymbol = "";
    d.kpFresh = true;
    d.kpDec = 0;
    d.kpDirty = false;
    d.kpResultCents = d.cents;
    d.kpExprText = d.cents === 0 ? "请输入金额或算式" : d.text;
    d.kpPreviewText = "= ¥" + d.text;
    notify();
  }

  function pressKeypad(key) {
    const d = state.draft;
    if (key === "close") {
      d.keyboardOpen = false;
      notify();
      return;
    }
    if (key === "clear") {
      d.kpCents = 0;
      d.kpOperandText = "0";
      d.kpAccCents = 0;
      d.kpOp = 0;
      d.kpOpSymbol = "";
      d.kpFresh = true;
      d.kpDec = 0;
      d.kpDirty = false;
      d.kpResultCents = 0;
      d.kpExprText = "已清空 · 请输入算式";
      d.kpPreviewText = "= ¥0";
      d.cents = 0;
      d.text = "0";
      notify();
      return;
    }
    if (key === "=") {
      if (d.kpOp !== 0) {
        syncDraftWithPreCalc();
        d.kpCents = d.kpResultCents;
        d.kpOperandText = centsToText(d.kpResultCents);
        d.kpOp = 0;
        d.kpOpSymbol = "";
        d.kpAccCents = 0;
      }
      d.kpFresh = true;
      d.kpDec = 0;
      d.kpDirty = true;
      d.kpExprText = "已预计算 · " + d.kpOperandText;
      d.kpPreviewText = "= ¥" + d.kpOperandText;
      d.cents = d.kpCents;
      d.text = d.kpOperandText;
      notify();
      return;
    }
    if (key === "done") {
      if (d.kpDirty && d.kpOp !== 0) {
        syncDraftWithPreCalc();
      }
      const finalCents = Math.max(0, d.cents);
      d.cents = finalCents;
      d.text = centsToText(finalCents);
      d.keyboardOpen = false;
      d.kpOp = 0;
      d.kpAccCents = 0;
      d.kpFresh = true;
      d.kpDec = 0;
      commitDraftBill();
      return;
    }

    if (["+", "-", "*", "/"].includes(key)) {
      const map = { "+": [1, "＋"], "-": [2, "−"], "*": [3, "×"], "/": [4, "÷"] };
      if (!d.kpFresh && d.kpOp !== 0) {
        syncDraftWithPreCalc();
        d.kpCents = d.kpResultCents;
        d.kpOperandText = centsToText(d.kpResultCents);
      }
      d.kpAccCents = d.kpCents;
      d.kpOp = map[key][0];
      d.kpOpSymbol = map[key][1];
      d.kpFresh = true;
      d.kpDec = 0;
      d.kpDirty = true;
      syncDraftWithPreCalc();
      notify();
      return;
    }

    if (key === ".") {
      if (d.kpFresh) {
        d.kpCents = 0;
        d.kpFresh = false;
        d.kpDec = 0;
      }
      d.kpDirty = true;
      if (d.kpDec === 0) {
        d.kpDec = 1;
        d.kpOperandText = centsToText(d.kpCents) + ".";
      }
      syncDraftWithPreCalc();
      notify();
      return;
    }

    if (key === "00") {
      if (d.kpFresh) {
        d.kpCents = 0;
        d.kpDec = 0;
        d.kpFresh = false;
      } else if (d.kpDec === 0 && d.kpCents * 100 <= 9999999) {
        d.kpCents = d.kpCents * 100;
      }
      d.kpDirty = true;
      d.kpOperandText = centsToText(d.kpCents);
      syncDraftWithPreCalc();
      notify();
      return;
    }

    const digit = Number(key);
    if (!Number.isNaN(digit)) {
      if (d.kpFresh) {
        d.kpCents = digit * 100;
        d.kpDec = 0;
        d.kpFresh = false;
      } else if (d.kpDec === 2) {
        d.kpCents += digit;
        d.kpDec = 3;
      } else if (d.kpDec === 1) {
        d.kpCents += digit * 10;
        d.kpDec = 2;
      } else if (d.kpDec === 0 && d.kpCents * 10 + digit * 100 <= 9999999) {
        d.kpCents = d.kpCents * 10 + digit * 100;
      }
      d.kpDirty = true;
      d.kpOperandText = centsToText(d.kpCents);
      syncDraftWithPreCalc();
      notify();
    }
  }

  function commitDraftBill(keepOnPage = false) {
    const d = state.draft;
    const amount = Math.round(d.cents) / 100;
    if (amount <= 0) {
      showToast("金额须大于 0，请先输入或计算");
      notify();
      return;
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const newBill = {
      id: "b_" + Date.now(),
      month: state.monthKey,
      day: d.day,
      time: hh + ":" + mm,
      type: d.type,
      category: d.category,
      title: (d.note || "").trim() || (d.category + (d.type === "expense" ? "支出" : "收入")),
      account: d.account,
      amount,
      mood: d.mood
    };
    state.bills.unshift(newBill);
    state.selectedDay = d.day;
    if (keepOnPage) {
      d.cents = 0;
      d.text = "0";
      showToast("已记一笔 ¥" + formatMoney(amount, false) + "，可继续记账");
      notify();
    } else {
      state.modal = { type: "success", payload: newBill };
      notify();
    }
  }

  function deleteBill(id) {
    state.bills = state.bills.filter(b => b.id !== id);
    showToast("已删除该笔账单，图表已同步更新");
    goBack();
  }

  function updateBill(id, patch) {
    const idx = state.bills.findIndex(b => b.id === id);
    if (idx !== -1) {
      state.bills[idx] = Object.assign({}, state.bills[idx], patch);
      showToast("账单已更新，所有图表已对平同步");
      notify();
    }
  }

  let splashTimer = null;
  let smsTimer = null;

  function startSplash(nextScreen = null) {
    clearTimeout(splashTimer);
    state.screen = "splash";
    state.modal = null;
    notify();
    splashTimer = setTimeout(() => {
      if (state.screen === "splash") {
        if (nextScreen) {
          navigate(nextScreen, { replace: true });
        } else if (state.user.loggedIn) {
          state.activeTab = "home";
          navigate("home", { tab: "home", replace: true });
        } else {
          navigate("login", { replace: true });
        }
      }
    }, 1600);
  }

  function skipSplash(target = null) {
    clearTimeout(splashTimer);
    if (target) {
      navigate(target, { replace: true });
    } else if (state.user.loggedIn) {
      state.activeTab = "home";
      navigate("home", { tab: "home", replace: true });
    } else {
      navigate("login", { replace: true });
    }
  }

  function startSmsCountdown() {
    if (!state.loginForm.phone.trim()) {
      state.loginForm.phone = "13800138000";
    }
    state.loginForm.code = "8848";
    state.loginForm.countdown = 60;
    showToast("演示验证码 8848 已发送并自动填入");
    clearInterval(smsTimer);
    smsTimer = setInterval(() => {
      if (state.loginForm.countdown <= 1) {
        clearInterval(smsTimer);
        state.loginForm.countdown = 0;
      } else {
        state.loginForm.countdown -= 1;
      }
      if (state.screen === "login") notify();
    }, 1000);
    notify();
  }

  function completeLogin(label, phoneStr) {
    const cleanPhone = (phoneStr || state.loginForm.phone || "13800138000").trim();
    const masked = cleanPhone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2");
    state.user = {
      loggedIn: true,
      name: label || "小鲨鱼用户",
      subtitle: `${masked} · 已开启云端同步`,
      phone: cleanPhone
    };
    state.settings.lastSyncTime = "刚刚 · 已加密同步";
    state.history = [];
    state.activeTab = "home";
    state.screen = "home";
    showToast("登录成功，欢迎回来！");
    notify();
  }

  function logout() {
    state.user = {
      loggedIn: false,
      name: "登录 / 注册",
      subtitle: "登录后，账单安全随身",
      phone: ""
    };
    state.loginForm.code = "";
    state.loginForm.countdown = 0;
    clearInterval(smsTimer);
    showToast("已退出当前账号");
    navigate("login", { replace: true });
  }

  function addBook(name, desc) {
    const cleanName = (name || "").trim();
    if (!cleanName) {
      showToast("请输入账本名称");
      return;
    }
    const badges = ["#FFD43B", "#9EE5D1", "#E9E2FF", "#FFE0EC"];
    state.books.forEach(b => { b.active = false; });
    state.books.push({
      id: "book-" + Date.now(),
      name: cleanName,
      desc: (desc || "").trim() || "自定义分类预算账本 · 实时联动",
      active: true,
      badge: badges[state.books.length % badges.length]
    });
    showToast(`已创建并切换到「${cleanName}」`);
    closeModal();
  }

  function addCustomCategory(name) {
    const clean = (name || "").trim();
    if (!clean) {
      showToast("请输入分类名称");
      return;
    }
    if (ns.EXPENSE_CATEGORIES.some(c => c.name === clean) || state.customCategories.some(c => c.name === clean)) {
      showToast("该分类已存在");
      return;
    }
    state.customCategories.push({
      id: clean,
      name: clean,
      icon: "more",
      color: "#FFD43B",
      pastel: "#FFF5D5"
    });
    showToast(`已添加自定义分类「${clean}」`);
    closeModal();
  }

  function resetDemoData() {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = createDefaultState();
    Object.keys(fresh).forEach(k => { state[k] = fresh[k]; });
    state.screen = "home";
    state.activeTab = "home";
    showToast("已恢复 6月 32笔对平演示数据");
    notify();
  }

  ns.store = {
    state,
    subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    notify,
    getMetrics,
    formatMoney,
    centsToText,
    navigate,
    goBack,
    openModal,
    closeModal,
    openQuickKeyboard,
    pressKeypad,
    commitDraftBill,
    deleteBill,
    updateBill,
    startSplash,
    skipSplash,
    startSmsCountdown,
    completeLogin,
    logout,
    addBook,
    addCustomCategory,
    showToast,
    resetDemoData
  };
})(window.SharkApp);
