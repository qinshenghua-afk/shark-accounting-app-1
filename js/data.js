window.SharkApp = window.SharkApp || {};
(function (ns) {
  ns.MONTHS = [
    { key: "2025-06", label: "2025年 06月", short: "6月", daysInMonth: 30, firstWeekday: 6 }, // June 1, 2025 is Sunday (col index 6 in Mon-Sun)
    { key: "2025-05", label: "2025年 05月", short: "5月", daysInMonth: 31, firstWeekday: 3 },
    { key: "2025-04", label: "2025年 04月", short: "4月", daysInMonth: 30, firstWeekday: 1 }
  ];

  ns.EXPENSE_CATEGORIES = [
    { id: "餐饮", name: "餐饮", icon: "food", color: "#FF6B4A", pastel: "#FFE8DF" },
    { id: "购物", name: "购物", icon: "bag", color: "#FFAFCC", pastel: "#FFEAF2" },
    { id: "交通", name: "交通", icon: "bus", color: "#C9BAFA", pastel: "#EFEAFF" },
    { id: "居家", name: "居家", icon: "home", color: "#FFA687", pastel: "#FFF0E6" },
    { id: "服饰", name: "服饰", icon: "shirt", color: "#9EE5D1", pastel: "#E4F9F2" },
    { id: "娱乐", name: "娱乐", icon: "play", color: "#C9BAFA", pastel: "#EFEAFF" },
    { id: "医疗", name: "医疗", icon: "med", color: "#FFAFCC", pastel: "#FFEAF2" },
    { id: "其他", name: "其他", icon: "more", color: "#FFD43B", pastel: "#FFF5D5" }
  ];

  ns.INCOME_CATEGORIES = [
    { id: "工资", name: "工资", icon: "salary", color: "#FFD43B", pastel: "#FFF5D5" },
    { id: "奖金", name: "奖金", icon: "bonus", color: "#9EE5D1", pastel: "#E4F9F2" },
    { id: "兼职", name: "兼职", icon: "parttime", color: "#C9BAFA", pastel: "#EFEAFF" },
    { id: "其他收入", name: "其他", icon: "more", color: "#FFAFCC", pastel: "#FFEAF2" }
  ];

  ns.RADAR_CATEGORIES = ["服饰", "餐饮", "居家", "交通", "其他", "医疗"];
  ns.BUDGET_CATEGORIES = ["餐饮", "居家", "服饰", "交通", "其他", "医疗"];

  ns.ACCOUNTS = [
    { id: "微信支付", name: "微信支付", note: "日常餐饮与购物", badge: "#FFF5D5" },
    { id: "支付宝", name: "支付宝", note: "含房租与奖金", badge: "#E4F9F2" },
    { id: "交通卡", name: "交通卡", note: "地铁公交出行", badge: "#EFEAFF" },
    { id: "招商银行卡", name: "招商银行卡", note: "收入主卡", badge: "#FFEAF2" }
  ];

  ns.MOOD_TAGS = [
    { id: "日常续命", bg: "#FFD43B" },
    { id: "快乐一下", bg: "#FFE5F0" },
    { id: "刚需必买", bg: "#E4F9F2" },
    { id: "理性省钱", bg: "#EFEAFF" }
  ];

  // Exact 32 reconciled bills for June 2025 (30 expenses = ¥6,280.00, 2 incomes = ¥12,000.00)
  ns.INITIAL_BILLS = [
    // 06-18 (¥66)
    { id: "b32", month: "2025-06", day: 18, time: "12:30", type: "expense", category: "餐饮", title: "午间能量补给", account: "微信支付", amount: 32, mood: "日常续命" },
    { id: "b31", month: "2025-06", day: 18, time: "09:15", type: "expense", category: "餐饮", title: "一杯燕麦拿铁", account: "支付宝", amount: 28, mood: "日常续命" },
    { id: "b30", month: "2025-06", day: 18, time: "08:45", type: "expense", category: "交通", title: "地铁通勤", account: "交通卡", amount: 6, mood: "刚需必买" },
    // 06-17 (¥648)
    { id: "b29", month: "2025-06", day: 17, time: "19:40", type: "expense", category: "餐饮", title: "月底囤货零食饮品", account: "支付宝", amount: 582, mood: "快乐一下" },
    { id: "b28", month: "2025-06", day: 17, time: "14:20", type: "expense", category: "交通", title: "机场/市区专车接驳", account: "微信支付", amount: 66, mood: "刚需必买" },
    // 06-16 (¥745)
    { id: "b27", month: "2025-06", day: 16, time: "18:50", type: "expense", category: "餐饮", title: "家庭周末聚餐买单", account: "微信支付", amount: 385, mood: "快乐一下" },
    { id: "b26", month: "2025-06", day: 16, time: "09:30", type: "expense", category: "交通", title: "周末跨城高铁票", account: "支付宝", amount: 360, mood: "刚需必买" },
    // 06-15 (¥320)
    { id: "b25", month: "2025-06", day: 15, time: "16:40", type: "expense", category: "其他", title: "好友生日礼物心意", account: "微信支付", amount: 320, mood: "快乐一下" },
    // 06-14 (¥180)
    { id: "b24", month: "2025-06", day: 14, time: "15:20", type: "expense", category: "餐饮", title: "周末烘焙与茶饮", account: "微信支付", amount: 156, mood: "快乐一下" },
    { id: "b23", month: "2025-06", day: 14, time: "11:10", type: "expense", category: "交通", title: "地铁与公交", account: "交通卡", amount: 24, mood: "日常续命" },
    // 06-13 (¥166)
    { id: "b22", month: "2025-06", day: 13, time: "13:10", type: "expense", category: "餐饮", title: "精品手冲与简餐", account: "支付宝", amount: 128, mood: "日常续命" },
    { id: "b21", month: "2025-06", day: 13, time: "08:50", type: "expense", category: "交通", title: "快车出行", account: "支付宝", amount: 38, mood: "刚需必买" },
    // 06-12 (¥1,200 expense + ¥1,500 income)
    { id: "b20", month: "2025-06", day: 12, time: "20:15", type: "expense", category: "服饰", title: "夏季通勤穿搭套装", account: "微信支付", amount: 1200, mood: "刚需必买" },
    { id: "b19", month: "2025-06", day: 12, time: "15:00", type: "income", category: "奖金", title: "季度项目绩效奖金", account: "支付宝", amount: 1500, mood: "快乐一下" },
    // 06-11 (¥74)
    { id: "b18", month: "2025-06", day: 11, time: "12:15", type: "expense", category: "餐饮", title: "便利店便当与酸奶", account: "微信支付", amount: 62, mood: "理性省钱" },
    { id: "b17", month: "2025-06", day: 11, time: "08:30", type: "expense", category: "交通", title: "地铁往返充值", account: "交通卡", amount: 12, mood: "日常续命" },
    // 06-09 (¥128)
    { id: "b16", month: "2025-06", day: 9, time: "18:30", type: "expense", category: "餐饮", title: "生鲜蔬果采购", account: "微信支付", amount: 116, mood: "刚需必买" },
    { id: "b15", month: "2025-06", day: 9, time: "08:40", type: "expense", category: "交通", title: "早晚地铁出行", account: "交通卡", amount: 12, mood: "日常续命" },
    // 06-08 (¥96)
    { id: "b14", month: "2025-06", day: 8, time: "11:05", type: "expense", category: "餐饮", title: "周末早午餐", account: "支付宝", amount: 78, mood: "快乐一下" },
    { id: "b13", month: "2025-06", day: 8, time: "14:15", type: "expense", category: "交通", title: "市内共享单车与快车", account: "微信支付", amount: 18, mood: "理性省钱" },
    // 06-07 (¥1,800)
    { id: "b12", month: "2025-06", day: 7, time: "10:00", type: "expense", category: "居家", title: "六月房租及物业", account: "支付宝", amount: 1800, mood: "刚需必买" },
    // 06-06 (¥320)
    { id: "b11", month: "2025-06", day: 6, time: "19:20", type: "expense", category: "餐饮", title: "周五烤肉聚餐", account: "微信支付", amount: 276, mood: "快乐一下" },
    { id: "b10", month: "2025-06", day: 6, time: "22:10", type: "expense", category: "交通", title: "夜间打车回家", account: "支付宝", amount: 44, mood: "刚需必买" },
    // 06-05 (¥68 expense + ¥10,500 income)
    { id: "b9", month: "2025-06", day: 5, time: "12:40", type: "expense", category: "餐饮", title: "工作日快餐与美式", account: "微信支付", amount: 56, mood: "日常续命" },
    { id: "b8", month: "2025-06", day: 5, time: "08:35", type: "expense", category: "交通", title: "地铁早高峰通勤", account: "交通卡", amount: 12, mood: "日常续命" },
    { id: "b7", month: "2025-06", day: 5, time: "09:30", type: "income", category: "工资", title: "六月工资到账", account: "招商银行卡", amount: 10500, mood: "快乐一下" },
    // 06-04 (¥215)
    { id: "b6", month: "2025-06", day: 4, time: "20:10", type: "expense", category: "餐饮", title: "同事聚餐分摊", account: "微信支付", amount: 179, mood: "快乐一下" },
    { id: "b5", month: "2025-06", day: 4, time: "21:40", type: "expense", category: "交通", title: "晚间打车出行", account: "支付宝", amount: 36, mood: "刚需必买" },
    // 06-02 (¥146)
    { id: "b4", month: "2025-06", day: 2, time: "19:00", type: "expense", category: "餐饮", title: "晚餐牛肉火锅", account: "微信支付", amount: 134, mood: "快乐一下" },
    { id: "b3", month: "2025-06", day: 2, time: "08:30", type: "expense", category: "交通", title: "地铁通勤往返", account: "交通卡", amount: 12, mood: "日常续命" },
    // 06-01 (¥108)
    { id: "b2", month: "2025-06", day: 1, time: "12:25", type: "expense", category: "餐饮", title: "轻食午餐与果茶", account: "微信支付", amount: 68, mood: "日常续命" },
    { id: "b1", month: "2025-06", day: 1, time: "17:10", type: "expense", category: "交通", title: "周日打车与地铁", account: "交通卡", amount: 40, mood: "理性省钱" },

    // 2025-05 demo records (so Month Switcher displays live May figures)
    { id: "m5_5", month: "2025-05", day: 25, time: "18:20", type: "expense", category: "餐饮", title: "好友烧烤聚餐", account: "微信支付", amount: 420, mood: "快乐一下" },
    { id: "m5_4", month: "2025-05", day: 18, time: "14:10", type: "expense", category: "服饰", title: "初夏防晒衬衫", account: "支付宝", amount: 680, mood: "刚需必买" },
    { id: "m5_3", month: "2025-05", day: 10, time: "10:00", type: "expense", category: "居家", title: "五月房租及物业", account: "支付宝", amount: 1800, mood: "刚需必买" },
    { id: "m5_2", month: "2025-05", day: 5, time: "09:30", type: "income", category: "工资", title: "五月工资到账", account: "招商银行卡", amount: 10500, mood: "快乐一下" },
    { id: "m5_1", month: "2025-05", day: 3, time: "11:15", type: "expense", category: "交通", title: "假期短途高铁票", account: "支付宝", amount: 340, mood: "快乐一下" },

    // 2025-04 demo records (so Month Switcher displays live April figures)
    { id: "m4_4", month: "2025-04", day: 20, time: "19:30", type: "expense", category: "医疗", title: "常规体检补充项目", account: "微信支付", amount: 460, mood: "刚需必买" },
    { id: "m4_3", month: "2025-04", day: 12, time: "12:15", type: "expense", category: "餐饮", title: "春季食堂与下午茶", account: "微信支付", amount: 890, mood: "日常续命" },
    { id: "m4_2", month: "2025-04", day: 7, time: "10:00", type: "expense", category: "居家", title: "四月房租及水电", account: "支付宝", amount: 1920, mood: "刚需必买" },
    { id: "m4_1", month: "2025-04", day: 5, time: "09:30", type: "income", category: "工资", title: "四月工资到账", account: "招商银行卡", amount: 10500, mood: "快乐一下" }
  ];

  ns.INITIAL_BOOKS = [
    { id: "book-main", name: "日常记账本", desc: "2025年06月 · 32笔收支 · 默认主账本", active: true, badge: "#FFD43B" },
    { id: "book-travel", name: "周末旅行账本", desc: "2025年05月 · 14笔 · 累计 ¥2,460", active: false, badge: "#9EE5D1" },
    { id: "book-side", name: "家庭共享账本", desc: "成员 2 人 · 已同步云端基础框架", active: false, badge: "#E9E2FF" }
  ];

  ns.FAQ_ITEMS = [
    { q: "Q1：新增账单后雷达图会实时更新吗？", a: "会！点击底部「+」记一笔并确认，首页 6 维雷达图、预算环与月历将联动刷新。" },
    { q: "Q2：如何核对本月每一笔消费？", a: "在首页雷达图点击「图表分析 ›」→「账单核对」，可查看 32 笔收支 1 对 1 对平表。" },
    { q: "Q3：超预算日历颜色代表什么？", a: "超出每日预算（默认 ¥200）的日期会用珊瑚橙高亮提醒，当前选中日期为明黄色。" }
  ];

  ns.LEGAL_DOCS = {
    terms: {
      title: "《用户服务协议》",
      lines: [
        "1. 鲨鱼记账为您提供本地优先、多维统计的个人记账与预算管理服务。",
        "2. 您的全部收支数据默认保存于当前设备浏览器本地存储（LocalStorage），不向第三方广告平台分享。",
        "3. 如开启云同步演示账号，多账本配置与预算偏好将仅用于跨页面联动计算展示。"
      ]
    },
    privacy: {
      title: "《隐私保护政策》",
      lines: [
        "1. 最小权限原则：应用不采集通讯录、定位、相册等与记账无关的敏感权限。",
        "2. 无广告追踪：无第三方广告 SDK 与个性化行为画像追踪。",
        "3. 数据控制权：您可随时在系统设置中导出 CSV/Excel/PDF 账单报表或一键重置演示数据。"
      ]
    }
  };

  ns.INITIAL_CATEGORY_BUDGETS = {
    "餐饮": 2500,
    "居家": 2200,
    "服饰": 1500,
    "交通": 1000,
    "其他": 800,
    "医疗": 0
  };
})(window.SharkApp);
