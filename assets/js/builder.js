/* 青禾互动 · 小店小程序选配器（样板） */
(function () {
  'use strict';

  var root = document.getElementById('builderRoot');
  if (!root) return;

  var PAGE_MODULES = {
    menu: { icon: '🧋', name: '菜单 / 点单', desc: '菜单/商品展示、分类、加购自提、下单记录（样板）', tag: '' },
    reserve: { icon: '📅', name: '预约留座', desc: '选日期/时段/人数提交预约，适合美业、餐饮、到店服务', tag: '' },
    member: { icon: '💳', name: '会员中心', desc: '等级、积分、积分兑换；不含真实储值/充值', tag: '不含储值' },
    coupons: { icon: '🎟️', name: '优惠券', desc: '券列表、使用门槛与模拟核销；配合会员积分兑换', tag: '' },
    service: { icon: '💬', name: '智能客服', desc: '预置常见问题与答案，模拟对话效果；不接入真实 AI', tag: '预置答案 · 模拟', green: true }
  };
  var PAGE_ORDER = ['menu', 'reserve', 'member', 'coupons', 'service'];

  var ACTIVITIES = {
    collect: { name: '集卡有礼', emoji: '🎴', file: 'collect.html', img: '../assets/img/preview-collect.png', desc: '抽卡集卡、重复卡兑换、集齐换券' },
    wheel: { name: '幸运大转盘', emoji: '🎡', file: 'lucky-wheel.html', img: '../assets/img/preview-wheel.png', desc: '转动抽奖，品牌、奖项、概率可换' },
    scratch: { name: '幸运刮刮乐', emoji: '🎫', file: 'scratch.html', img: '../assets/img/preview-scratch.png', desc: '刮开涂层，券码、每日次数可配' },
    quiz: { name: '品牌答题闯关', emoji: '📝', file: 'quiz.html', img: '../assets/img/preview-quiz.png', desc: '随机抽题、道具、本机排行与成绩卡' },
    memory: { name: '品牌翻翻乐', emoji: '🃏', file: 'memory.html', img: '../assets/img/preview-memory.png', desc: '翻牌记忆配对，卡面可换品牌/产品图' }
  };
  var ACTIVITY_ORDER = ['collect', 'wheel', 'scratch', 'quiz', 'memory'];

  var PRESETS = [
    { id: 'tea', name: '茶饮 / 烘焙 · 开张活动版', desc: '菜单点单 + 优惠券 + 集卡/转盘 + 预置客服', modules: ['menu', 'coupons', 'service'], activities: ['collect', 'wheel'] },
    { id: 'beauty', name: '美业 / 生活服务 · 预约会员版', desc: '预约留座 + 会员 + 优惠券 + 转盘 + 预置客服', modules: ['reserve', 'member', 'coupons', 'service'], activities: ['wheel'] },
    { id: 'retail', name: '零售 / 社区 · 复购活动版', desc: '菜单点单 + 会员 + 优惠券 + 集卡/刮刮乐 + 预置客服', modules: ['menu', 'member', 'coupons', 'service'], activities: ['collect', 'scratch'] }
  ];

  var PRODUCTS = [
    { id: 'fruit', cat: 'fruit', name: '满杯鲜果茶', desc: '鲜切橙子 + 青提 + 茉莉绿茶', price: 16, emoji: '🍊', badge: '招牌' },
    { id: 'grape', cat: 'fruit', name: '青提茉莉', desc: '青提果肉 + 茉莉初雪', price: 16, emoji: '🍇', badge: '' },
    { id: 'strawberry', cat: 'fruit', name: '草莓啵啵', desc: '当季草莓 + 鲜奶 + 啵啵', price: 18, emoji: '🍓', badge: '店长推荐' },
    { id: 'peach', cat: 'fruit', name: '蜜桃乌龙', desc: '蜜桃果肉 + 清香乌龙', price: 15, emoji: '🍑', badge: '' },
    { id: 'coconut', cat: 'fruit', name: '椰椰清补凉', desc: '生椰乳 + 椰果 + 红豆', price: 17, emoji: '🥥', badge: '' },
    { id: 'pearl', cat: 'milk', name: '招牌珍珠奶茶', desc: '红茶 + 鲜奶 + 黑糖珍珠', price: 13, emoji: '🧋', badge: '招牌' },
    { id: 'taro', cat: 'milk', name: '芋泥波波', desc: '手作芋泥 + 鲜奶 + 小芋圆', price: 15, emoji: '🍠', badge: '' },
    { id: 'spring', cat: 'tea', name: '四季春', desc: '清香乌龙，回甘不涩', price: 10, emoji: '🍵', badge: '' },
    { id: 'pudding', cat: 'snack', name: '焦糖布丁', desc: '手工熬制焦糖', price: 8, emoji: '🍮', badge: '' },
    { id: 'cake', cat: 'snack', name: '黄油小蛋糕', desc: '每日现烤，松软不腻', price: 12, emoji: '🍰', badge: '' }
  ];
  var CATS = [{ id: 'fruit', name: '招牌果茶' }, { id: 'milk', name: '奶茶' }, { id: 'tea', name: '纯茶' }, { id: 'snack', name: '小食' }];
  var RESERVE_DATES = ['今天 12.23', '明天 12.24', '后天 12.25'];
  var RESERVE_TIMES = ['12:00', '14:00', '18:00', '19:30'];
  var RESERVE_PEOPLE = ['1–2 人', '3–4 人', '5 人以上'];
  var PICKUP_TIMES = ['立即取（约 15 分钟）', '12:30', '13:00', '18:00'];
  var EXCHANGES = [
    { id: 'ex1', name: '小料券', cost: 300, emoji: '🍮' },
    { id: 'ex2', name: '5 元无门槛券', cost: 500, emoji: '🎟️' },
    { id: 'ex3', name: '周边杯套', cost: 800, emoji: '🎁' }
  ];
  var COLLECT_CARDS = [['🍋', '柠檬卡', true], ['🍓', '草莓卡', true], ['🍑', '蜜桃卡', false], ['🥥', '椰椰卡', false], ['🧋', '招牌卡', false]];

  function initialCoupons() {
    return [
      { id: 'c1', title: '5 元无门槛券', desc: '全场饮品可用，不与其他优惠同享', expire: '12.31 到期', emoji: '🎟️', used: false },
      { id: 'c2', title: '第二杯半价券', desc: '同款/同价第二杯半价', expire: '12.31 到期', emoji: '🥤', used: false },
      { id: 'c3', title: '招牌果茶免单券', desc: '集卡活动奖励，指定招牌果茶一杯', expire: '1.20 到期', emoji: '🧋', used: false }
    ];
  }

  var state = {
    modules: {},
    activities: {},
    preset: 'tea',
    screen: 'home',
    activeCat: 'fruit',
    cart: {},
    reserve: { date: RESERVE_DATES[0], time: RESERVE_TIMES[2], people: RESERVE_PEOPLE[0], note: '' },
    pickupTime: PICKUP_TIMES[0],
    points: 1280,
    coupons: initialCoupons(),
    orders: [{ id: 'SAMPLE-001', type: 'pickup', title: '自提点单', detail: '满杯鲜果茶 ×1', total: 16, time: '今天 12:10', status: '已完成（样板记录）' }],
    activeActivity: null,
    chatLog: [],
    chatQA: [],
    view: 'config'
  };

  var phone = document.querySelector('.builder-phone');
  var screens = {
    home: document.getElementById('screenHome'),
    order: document.getElementById('screenOrder'),
    reserve: document.getElementById('screenReserve'),
    member: document.getElementById('screenMember'),
    coupons: document.getElementById('screenCoupons')
  };
  var scroller = document.getElementById('builderScreens');
  var tabbar = document.getElementById('builderTabbar');
  var presetGrid = document.getElementById('presetGrid');
  var pageModulesBox = document.getElementById('pageModules');
  var activityModulesBox = document.getElementById('activityModules');
  var selectedCountEl = document.getElementById('selectedCount');
  var selectedSummaryEl = document.getElementById('selectedSummary');
  var mobileCountEl = document.getElementById('mobileCount');
  var serviceFab = document.getElementById('serviceFab');
  var activityOverlay = document.getElementById('activityOverlay');
  var activityTitle = document.getElementById('activityTitle');
  var activitySwitch = document.getElementById('activitySwitch');
  var activityFrame = document.getElementById('activityFrame');
  var chatOverlay = document.getElementById('chatOverlay');
  var chatBubbles = document.getElementById('chatBubbles');
  var chatQuestions = document.getElementById('chatQuestions');
  var chatForm = document.getElementById('chatForm');
  var chatInput = document.getElementById('chatInput');
  var sheet = document.getElementById('builderSheet');
  var sheetContent = document.getElementById('builderSheetContent');
  var summaryModal = document.getElementById('summaryModal');
  var summaryText = document.getElementById('summaryText');
  var summaryModulesEl = document.getElementById('summaryModules');
  var summaryEstimateEl = document.getElementById('summaryEstimate');
  var summaryNotesEl = document.getElementById('summaryNotes');
  var mobileTabs = document.getElementById('builderMobileTabs');

  function toast(msg) { if (window.QH && window.QH.toast) window.QH.toast(msg); }
  function has(k) { return !!state.modules[k]; }
  function hasAct(k) { return !!state.activities[k]; }
  function activeModuleKeys() { return PAGE_ORDER.filter(has); }
  function activeActivityKeys() { return ACTIVITY_ORDER.filter(hasAct); }
  function totalSelected() { return activeModuleKeys().length + activeActivityKeys().length; }
  function prodById(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
  function money(n) { return '¥' + n; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function cartCount() { return Object.keys(state.cart).reduce(function (s, id) { return s + state.cart[id]; }, 0); }
  function cartTotal() { return Object.keys(state.cart).reduce(function (s, id) { return s + state.cart[id] * prodById(id).price; }, 0); }

  /* ---------------- 配置面板 ---------------- */
  function renderConfig() {
    presetGrid.innerHTML = PRESETS.map(function (p) {
      var tags = p.modules.slice(0, 3).map(function (m) { return PAGE_MODULES[m].icon + ' ' + PAGE_MODULES[m].name; });
      if (p.activities.length) tags.push('🎮 ' + p.activities.map(function (a) { return ACTIVITIES[a].name; }).join(' / '));
      var active = state.preset === p.id;
      return '<button type="button" class="preset-card' + (active ? ' active' : '') + '" data-preset="' + p.id + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
        '<b>' + p.name + '</b><small>' + p.desc + '</small>' +
        '<span class="preset-tags">' + tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</span>' +
        '<span class="preset-use">' + (active ? '✓ 已套用，可继续加减' : '一键套用 →') + '</span></button>';
    }).join('');

    pageModulesBox.innerHTML = PAGE_ORDER.map(function (key) {
      var m = PAGE_MODULES[key];
      var checked = has(key);
      var tag = m.tag ? '<span class="mo-tag' + (m.green ? ' green' : '') + '">' + m.tag + '</span>' : '';
      return '<label class="module-opt">' +
        '<input type="checkbox" data-module="' + key + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="mo-icon" aria-hidden="true">' + m.icon + '</span>' +
        '<span class="mo-body"><b>' + m.name + tag + '</b><small>' + m.desc + '</small></span>' +
        '<span class="mo-check" aria-hidden="true">✓</span></label>';
    }).join('');

    activityModulesBox.innerHTML = ACTIVITY_ORDER.map(function (key) {
      var a = ACTIVITIES[key];
      var checked = hasAct(key);
      return '<label class="activity-opt">' +
        '<input type="checkbox" data-activity="' + key + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="ao-thumb"><img src="' + a.img + '" alt="' + a.name + ' Demo 预览" loading="lazy"></span>' +
        '<span class="ao-body"><b>' + a.name + '</b><small>' + a.desc + '</small><span class="ao-play">手机里可玩 →</span></span>' +
        '<span class="mo-check" aria-hidden="true">✓</span></label>';
    }).join('');

    updateSelectionUI();
  }

  function updateSelectionUI() {
    var mods = activeModuleKeys();
    var acts = activeActivityKeys();
    var count = mods.length + acts.length;
    selectedCountEl.textContent = count;
    mobileCountEl.textContent = count;
    var parts = mods.map(function (k) { return PAGE_MODULES[k].name; });
    if (acts.length) parts.push('活动页：' + acts.map(function (k) { return ACTIVITIES[k].name; }).join(' / '));
    selectedSummaryEl.textContent = count ? parts.join(' · ') : '还没选模块，先点一个推荐起点或自由勾选';
  }

  function applyPreset(id, silent) {
    var p = PRESETS.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    state.modules = {};
    state.activities = {};
    p.modules.forEach(function (k) { state.modules[k] = true; });
    p.activities.forEach(function (k) { state.activities[k] = true; });
    state.preset = p.id;
    if (!screenExists(state.screen)) state.screen = 'home';
    closeActivity();
    closeChat();
    closeSheet();
    syncPreview();
    renderConfig();
    if (!silent) toast('已套用：' + p.name + '（可继续加减）');
  }

  function resetBuilder() {
    state.modules = {};
    state.activities = {};
    state.preset = null;
    state.screen = 'home';
    closeActivity();
    closeChat();
    closeSheet();
    syncPreview();
    renderConfig();
    toast('已清空，可以重新选模块');
  }

  /* ---------------- 手机 Tab / 屏幕 ---------------- */
  function getTabs() {
    var tabs = [{ id: 'home', label: '首页', icon: '🏠' }];
    if (has('menu')) tabs.push({ id: 'order', label: '点单', icon: '🧋' });
    if (has('reserve')) tabs.push({ id: 'reserve', label: '预约', icon: '📅' });
    if (has('member')) tabs.push({ id: 'member', label: '会员', icon: '💳' });
    if (has('coupons')) tabs.push({ id: 'coupons', label: '我的券', icon: '🎟️' });
    return tabs;
  }
  function screenExists(id) { return getTabs().some(function (t) { return t.id === id; }); }

  function renderTabbar() {
    var tabs = getTabs();
    tabbar.style.gridTemplateColumns = 'repeat(' + tabs.length + ', 1fr)';
    tabbar.innerHTML = tabs.map(function (t) {
      return '<button type="button" data-tab="' + t.id + '" class="' + (state.screen === t.id ? 'active' : '') + '"><span>' + t.icon + '</span>' + t.label + '</button>';
    }).join('');
  }

  function switchScreen(id) {
    if (!screenExists(id)) id = 'home';
    state.screen = id;
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle('active', k === id); });
    tabbar.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === id); });
    scroller.scrollTop = 0;
  }

  function syncPreview() {
    if (!screenExists(state.screen)) state.screen = 'home';
    renderTabbar();
    renderHome();
    if (has('menu')) renderOrder();
    if (has('reserve')) renderReserve();
    if (has('member')) renderMember();
    if (has('coupons')) renderCoupons();
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle('active', k === state.screen); });
    serviceFab.hidden = !has('service');
    if (state.activeActivity && !hasAct(state.activeActivity)) closeActivity();
    if (hasAct(state.activeActivity)) { renderActivitySwitch(); }
    if (!has('service')) closeChat();
    updateSelectionUI();
  }

  /* ---------------- 首页 ---------------- */
  function productCard(p) {
    var qty = state.cart[p.id] || 0;
    return '<div class="p-product">' +
      '<div class="p-prod-emoji">' + p.emoji + '</div>' +
      '<div class="p-prod-info"><div class="p-prod-name">' + p.name + (p.badge ? ' <span class="p-tag">' + p.badge + '</span>' : '') + '</div>' +
      '<small>' + p.desc + '</small><div class="p-prod-bottom"><b>' + money(p.price) + '</b>' +
      (qty ? '<span class="p-qty">已选 ' + qty + '</span>' : '') + '</div></div>' +
      '<button type="button" class="p-add" data-add="' + p.id + '" aria-label="添加' + p.name + '">+</button></div>';
  }

  function renderHome() {
    var actKeys = activeActivityKeys();
    var firstAct = actKeys[0] || '';
    var quick = [];
    if (has('menu')) quick.push({ attr: 'data-go="order"', icon: '🧋', label: '点单/菜单' });
    if (has('reserve')) quick.push({ attr: 'data-go="reserve"', icon: '📅', label: '预约留座' });
    if (has('member')) quick.push({ attr: 'data-go="member"', icon: '💳', label: '会员中心' });
    if (has('coupons')) quick.push({ attr: 'data-go="coupons"', icon: '🎟️', label: '我的券' });
    if (has('service')) quick.push({ attr: 'data-open-chat', icon: '💬', label: '智能客服' });
    if (actKeys.length) quick.push({ attr: 'data-open-activity="' + firstAct + '"', icon: '🎮', label: '活动页' });

    // 首屏按钮
    var primary = '', secondary = '';
    if (has('menu')) primary = '<button type="button" class="p-btn" data-go="order">立即点单</button>';
    else if (actKeys.length) primary = '<button type="button" class="p-btn" data-open-activity="' + firstAct + '">参与活动</button>';
    else if (has('service')) primary = '<button type="button" class="p-btn" data-open-chat>问智能客服</button>';
    else if (has('reserve')) primary = '<button type="button" class="p-btn" data-go="reserve">预约留座</button>';
    else if (has('member')) primary = '<button type="button" class="p-btn" data-go="member">会员中心</button>';
    else if (has('coupons')) primary = '<button type="button" class="p-btn" data-go="coupons">看优惠券</button>';
    else primary = '<button type="button" class="p-btn" data-focus-config>去选模块</button>';

    if (has('service') && primary.indexOf('data-open-chat') === -1) secondary = '<button type="button" class="p-btn ghost" data-open-chat>问智能客服</button>';
    else if (actKeys.length && primary.indexOf('data-open-activity') === -1) secondary = '<button type="button" class="p-btn ghost" data-open-activity="' + firstAct + '">参与活动</button>';
    else if (has('member') && primary.indexOf('data-go="member"') === -1) secondary = '<button type="button" class="p-btn ghost" data-go="member">会员中心</button>';
    else if (has('reserve') && primary.indexOf('data-go="reserve"') === -1) secondary = '<button type="button" class="p-btn ghost" data-go="reserve">预约留座</button>';

    var heroSub = actKeys.length
      ? '活动页已选 ' + actKeys.length + ' 个 · 点开就能在手机里玩'
      : (totalSelected() ? '已按你的选配生成样板页面 · 可继续在左侧加减' : '还没选模块 · 先点左侧推荐起点或自由勾选');

    var quickCols = quick.length > 4 ? 3 : Math.max(quick.length, 2);
    var html = '<div class="p-hero">' +
      '<div class="p-hero-top"><span>青禾茶铺</span><span class="p-pill">样板店</span></div>' +
      '<h2>一杯好茶<br>一份好运</h2>' +
      '<p>' + heroSub + '</p>' +
      '<div class="p-hero-actions">' + primary + secondary + '</div></div>';

    if (quick.length) {
      html += '<div class="p-quick builder-quick" style="grid-template-columns:repeat(' + quickCols + ',1fr)">' +
        quick.map(function (q) { return '<button type="button" ' + q.attr + '>' + q.icon + '<span>' + q.label + '</span></button>'; }).join('') + '</div>';
    }

    if (actKeys.length) {
      html += '<div class="p-card p-activities">' +
        '<div class="p-act-head"><b>活动页 · 已选 ' + actKeys.length + ' 个</b><span class="p-tag orange">可直接玩</span></div>' +
        '<div class="p-act-list">' + actKeys.map(function (k) {
          var a = ACTIVITIES[k];
          return '<button type="button" class="p-act-row" data-open-activity="' + k + '">' +
            '<span class="p-act-emoji">' + a.emoji + '</span>' +
            '<span class="p-act-info"><b>' + a.name + '</b><small>' + a.desc + '</small></span>' +
            '<span class="p-act-go">去玩 →</span></button>';
        }).join('') + '</div>' +
        '<p class="p-tiny">活动页在手机里可直接玩；正式上线换成你的品牌、奖品与规则。</p></div>';
    }

    if (has('menu')) {
      html += '<div class="p-section-title">店长推荐 <small>点 + 加入点单</small></div>' +
        '<div class="p-products">' + ['fruit', 'strawberry', 'coconut'].map(function (id) { return productCard(prodById(id)); }).join('') + '</div>';
    }

    if (!totalSelected()) {
      html += '<div class="p-empty-guide"><b>还没选模块</b>在左边勾选「页面模块 / 活动页」，或点一个推荐起点，手机预览会马上变化。<br><button type="button" class="p-btn" data-focus-config>去选模块</button></div>';
    }

    screens.home.innerHTML = html;
  }

  /* ---------------- 点单 / 菜单 ---------------- */
  function renderOrder() {
    var html = '<div class="p-title-row"><b>点单自提</b><span class="p-pill light">青禾茶铺</span></div>' +
      '<div class="p-cats">' + CATS.map(function (c) {
        return '<button type="button" class="' + (c.id === state.activeCat ? 'active' : '') + '" data-cat="' + c.id + '">' + c.name + '</button>';
      }).join('') + '</div>' +
      '<div class="p-products">' + PRODUCTS.filter(function (p) { return p.cat === state.activeCat; }).map(productCard).join('') + '</div>' +
      '<div class="p-cartbar" data-cartbar hidden><div><b data-cart-total>¥0</b><small data-cart-text>未选购商品</small></div>' +
      '<button type="button" class="p-btn" data-checkout>去结算</button></div>' +
      '<p class="p-tiny">样板演示：不产生真实支付；真实小程序/点单需主体资质、商户号与模板/合作方配置。</p>';
    screens.order.innerHTML = html;
    updateCartBar();
  }
  function updateCartBar() {
    if (!screens.order) return;
    var bar = screens.order.querySelector('[data-cartbar]');
    if (!bar) return;
    var n = cartCount();
    bar.hidden = n === 0;
    if (n > 0) {
      bar.querySelector('[data-cart-total]').textContent = money(cartTotal());
      bar.querySelector('[data-cart-text]').textContent = '共 ' + n + ' 件 · 到店自提';
    }
  }
  function addToCart(id) {
    if (!prodById(id)) return;
    state.cart[id] = (state.cart[id] || 0) + 1;
    renderHome();
    if (has('menu')) renderOrder();
    toast('已加入购物车：' + prodById(id).name + '（样板演示）');
  }

  function openSheet(html) { sheetContent.innerHTML = html; sheet.hidden = false; }
  function closeSheet() { sheet.hidden = true; sheetContent.innerHTML = ''; }

  function openCheckout() {
    if (!cartCount()) return;
    var rows = Object.keys(state.cart).map(function (id) {
      var p = prodById(id);
      return '<div class="p-sheet-row"><span>' + p.emoji + ' ' + p.name + ' ×' + state.cart[id] + '</span><b>' + money(p.price * state.cart[id]) + '</b></div>';
    }).join('');
    var html = '<h3>确认订单</h3><div class="p-sheet-list">' + rows + '</div>' +
      '<div class="p-sheet-total"><span>合计</span><b>' + money(cartTotal()) + '</b></div>' +
      '<div class="p-reserve-label">自提时间</div><div class="p-chip-row">' +
      PICKUP_TIMES.map(function (t) {
        return '<button type="button" class="' + (t === state.pickupTime ? 'active' : '') + '" data-pickup-time="' + t + '">' + t + '</button>';
      }).join('') + '</div>' +
      '<button type="button" class="p-btn block" data-submit-order>提交订单</button>' +
      '<p class="p-tiny">样板演示：不会产生真实支付；正式项目需接客户商户号与平台规则。</p>';
    openSheet(html);
  }

  function submitOrder() {
    if (!cartCount()) return;
    var detail = Object.keys(state.cart).map(function (id) { return prodById(id).name + ' ×' + state.cart[id]; }).join('、');
    var total = cartTotal();
    var id = 'QH' + String(Math.floor(1000 + Math.random() * 9000));
    state.orders.push({ id: id, type: 'pickup', title: '自提点单', detail: detail, total: total, time: state.pickupTime, status: '待取餐' });
    state.cart = {};
    state.pickupTime = PICKUP_TIMES[0];
    renderHome();
    if (has('menu')) renderOrder();
    if (has('coupons')) renderCoupons();
    var next = has('coupons')
      ? '<button type="button" class="p-btn block" data-sheet-go="coupons">查看我的订单</button>'
      : '<button type="button" class="p-btn block" data-close-builder-sheet>继续逛逛</button>';
    openSheet('<div class="p-success"><div class="p-success-emoji">🎉</div><h3>下单成功</h3>' +
      '<p>订单号 ' + id + ' · 自提时间：' + state.orders[state.orders.length - 1].time + '</p>' +
      '<div class="p-sheet-total"><span>合计</span><b>' + money(total) + '</b></div>' + next +
      '<p class="p-tiny">样板演示订单，仅保存在当前页面。</p></div>');
  }

  /* ---------------- 预约 ---------------- */
  function renderReserve() {
    screens.reserve.innerHTML = '<div class="p-title-row"><b>预约留座</b><span class="p-pill light">青禾茶铺</span></div>' +
      '<div class="p-card p-reserve">' +
      '<div class="p-reserve-label">选择日期</div><div class="p-chip-row">' + RESERVE_DATES.map(function (d) {
        return '<button type="button" class="' + (d === state.reserve.date ? 'active' : '') + '" data-reserve-date="' + d + '">' + d + '</button>';
      }).join('') + '</div>' +
      '<div class="p-reserve-label">到店时间</div><div class="p-chip-row">' + RESERVE_TIMES.map(function (t) {
        return '<button type="button" class="' + (t === state.reserve.time ? 'active' : '') + '" data-reserve-time="' + t + '">' + t + '</button>';
      }).join('') + '</div>' +
      '<div class="p-reserve-label">用餐人数</div><div class="p-chip-row">' + RESERVE_PEOPLE.map(function (p) {
        return '<button type="button" class="' + (p === state.reserve.people ? 'active' : '') + '" data-reserve-people="' + p + '">' + p + '</button>';
      }).join('') + '</div>' +
      '<div class="p-field"><label for="reserveNote">备注（选填）</label><input id="reserveNote" type="text" placeholder="例如：需要靠窗座位 / 带小朋友" maxlength="40" value="' + esc(state.reserve.note) + '"></div>' +
      '<button type="button" class="p-btn block" data-reserve-submit>提交预约</button>' +
      '<p class="p-tiny">样板演示：提交后只在当前页面记录，不会发送到真实门店；正式项目可设置时段、人数上限与确认通知。</p></div>';
  }

  function submitReserve() {
    var id = 'R' + String(Math.floor(1000 + Math.random() * 9000));
    var note = state.reserve.note.trim();
    var detail = state.reserve.date + ' ' + state.reserve.time + ' · ' + state.reserve.people + (note ? ' · ' + note : '');
    state.orders.push({ id: id, type: 'reserve', title: '预约留座', detail: detail, total: 0, time: state.reserve.date + ' ' + state.reserve.time, status: '预约成功' });
    if (has('coupons')) renderCoupons();
    var next = has('coupons')
      ? '<button type="button" class="p-btn block" data-sheet-go="coupons">查看我的预约</button>'
      : '<button type="button" class="p-btn block" data-close-builder-sheet>继续逛逛</button>';
    openSheet('<div class="p-success"><div class="p-success-emoji">📅</div><h3>预约成功</h3>' +
      '<p>' + esc(detail) + '</p><p>预约号 ' + id + ' · 到店报手机号即可（样板演示）</p>' + next +
      '<p class="p-tiny">本原型仅作流程演示，未向真实门店发送预约。</p></div>');
  }

  /* ---------------- 会员 ---------------- */
  function renderMember() {
    var unused = state.coupons.filter(function (c) { return !c.used; }).length;
    var couponText = has('coupons') ? unused + ' 张优惠券' : '优惠券未选配';
    var html = '<div class="p-title-row"><b>会员中心</b><span class="p-pill light">样板会员</span></div>' +
      '<div class="p-member-card">' +
      '<div class="p-member-top"><span>青禾会员 · 银卡</span><span class="p-pill lime">会员日周三</span></div>' +
      '<div class="p-member-num"><b>' + state.points + '</b><small>可用积分</small></div>' +
      '<div class="p-member-foot"><span>' + couponText + '</span><button type="button" class="p-mini-btn" data-member-code>会员码</button></div></div>' +
      '<div class="p-benefits"><span>🥤 周三第二杯半价</span><span>⭐ 消费 1 元积 1 分</span><span>🎁 积分兑券/周边</span></div>';

    if (hasAct('collect')) {
      html += '<div class="p-card p-collect"><div class="p-row"><b>集卡进度 <span id="memberCollectText">2 / 5</span></b>' +
        '<button type="button" class="p-link" data-open-activity="collect" style="border:0;background:transparent;padding:0;cursor:pointer;font-family:inherit">去集卡 →</button></div>' +
        '<div class="p-mini-cards">' + COLLECT_CARDS.map(function (c) {
          return '<div class="p-mini-card' + (c[2] ? ' owned' : '') + '"><span>' + c[0] + '</span><small>' + c[1] + '</small></div>';
        }).join('') + '</div><p class="p-tiny">集齐 5 张可兑换招牌果茶免单券；点「去集卡」可在手机里试玩完整活动。</p></div>';
    }

    html += '<div class="p-section-title">积分兑换</div><div class="p-exchange">' +
      EXCHANGES.map(function (e) {
        return '<div class="p-exchange-row"><div><b>' + e.emoji + ' ' + e.name + '</b><small>' + e.cost + ' 积分</small></div>' +
          '<button type="button" class="p-mini-btn" data-exchange="' + e.id + '"' + (has('coupons') ? '' : ' disabled title="需先选配优惠券模块"') + '>兑换</button></div>';
      }).join('') + '</div>';
    if (!has('coupons')) {
      html += '<p class="p-tiny">积分兑换出的券需要「优惠券」模块承接；在左侧勾选「优惠券」后即可兑换。</p>';
    }

    html += '<div class="p-card p-stored p-stored-lock">' +
      '<div class="p-row"><b>储值 / 充值</b><span class="p-pill light">不提供</span></div>' +
      '<p class="p-tiny">真实储值/充值涉及资金与预付合规，需商家主体、支付与单独评估；本样板不提供真实充值。</p>' +
      '<button type="button" class="p-btn ghost block" disabled>需单独合规评估</button></div>';
    screens.member.innerHTML = html;
  }

  function exchange(id) {
    var ex = EXCHANGES.filter(function (e) { return e.id === id; })[0];
    if (!ex) return;
    if (!has('coupons')) { toast('积分兑换需先勾选「优惠券」模块'); return; }
    if (state.points < ex.cost) { toast('积分不足（样板演示）'); return; }
    state.points -= ex.cost;
    state.coupons.unshift({ id: 'ex-' + Date.now(), title: ex.name, desc: '积分兑换（样板演示）', expire: '12.31 到期', emoji: ex.emoji, used: false });
    renderMember();
    renderCoupons();
    toast('兑换成功：' + ex.name + '（样板演示）');
  }

  function openMemberCode() {
    openSheet('<div class="p-success"><div class="p-success-emoji">💳</div><h3>青禾会员码</h3>' +
      '<p>到店出示会员码，享会员日第二杯半价与积分累计。</p>' +
      '<div class="p-code-box"><div class="p-code-bars"></div><b>QH · 2026 · 1223 · 8801</b><small>样板会员码 · 非真实会员信息</small></div>' +
      '<button type="button" class="p-btn block" data-close-builder-sheet>关闭</button></div>');
  }

  /* ---------------- 我的券 / 订单 ---------------- */
  function renderCoupons() {
    var unused = state.coupons.filter(function (c) { return !c.used; }).length;
    var html = '<div class="p-title-row"><b>我的券 / 订单</b><span class="p-pill light">样板用户</span></div>' +
      '<div class="p-card p-user"><div class="p-avatar">禾</div><div><b>微信用户 · 青禾会员</b><small>青禾茶铺（样板店）</small></div></div>' +
      '<div class="p-section-title">我的优惠券 <small>' + unused + ' 张可用</small></div><div class="p-coupons">' +
      (state.coupons.length ? state.coupons.map(function (c, idx) {
        return '<div class="p-coupon' + (c.used ? ' used' : '') + '">' +
          '<div class="p-coupon-left"><span>' + c.emoji + '</span><b>' + esc(c.title) + '</b></div>' +
          '<div class="p-coupon-mid"><small>' + esc(c.desc) + '</small><small>' + esc(c.expire) + '</small></div>' +
          '<button type="button" class="p-mini-btn' + (c.used ? ' used' : '') + '" data-coupon-use="' + idx + '"' + (c.used ? ' disabled' : '') + '>' + (c.used ? '已使用' : '模拟核销') + '</button></div>';
      }).join('') : '<div class="p-empty">暂无优惠券</div>') +
      '</div><div class="p-section-title">我的订单 / 预约</div><div class="p-orders">' +
      state.orders.slice().reverse().map(function (o) {
        return '<div class="p-order"><div class="p-row"><b>' + esc(o.title) + '</b><span class="p-status">' + esc(o.status) + '</span></div>' +
          '<div class="p-order-sub">' + esc(o.detail) + '</div>' +
          '<div class="p-order-foot"><small>' + esc(o.time) + ' · ' + esc(o.id) + '</small>' + (o.total ? '<b>' + money(o.total) + '</b>' : '') + '</div></div>';
      }).join('') + '</div>';

    if (has('service')) {
      html += '<div class="p-card p-help"><div class="p-row"><b>需要帮忙？</b><button type="button" class="p-mini-btn" data-open-chat>联系智能客服</button></div><p class="p-tiny">营业时间 10:00—22:00 · 智能客服为预置答案演示</p></div>';
    }
    screens.coupons.innerHTML = html;
  }

  function useCoupon(idx) {
    var c = state.coupons[idx];
    if (!c || c.used) return;
    c.used = true;
    renderCoupons();
    if (has('member')) renderMember();
    toast('已模拟核销：' + c.title + '（样板演示）');
  }

  /* ---------------- 活动页（内嵌 Demo 可玩） ---------------- */
  function renderActivitySwitch() {
    var keys = activeActivityKeys();
    activitySwitch.hidden = keys.length <= 1;
    activitySwitch.innerHTML = keys.map(function (k) {
      return '<button type="button" class="' + (k === state.activeActivity ? 'active' : '') + '" data-switch-activity="' + k + '">' + ACTIVITIES[k].emoji + ' ' + ACTIVITIES[k].name + '</button>';
    }).join('');
  }

  function openActivity(key) {
    if (!hasAct(key)) return;
    closeChat();
    closeSheet();
    state.activeActivity = key;
    var a = ACTIVITIES[key];
    activityTitle.textContent = a.name;
    renderActivitySwitch();
    activityOverlay.hidden = false;
    if (activityFrame.getAttribute('data-key') !== key) {
      activityFrame.setAttribute('data-key', key);
      activityFrame.src = '../demos/' + a.file + '?embed=builder';
    }
  }
  function closeActivity() {
    state.activeActivity = null;
    activityOverlay.hidden = true;
  }
  function applyEmbedStyle() {
    try {
      var doc = activityFrame.contentDocument;
      if (!doc || !doc.body) return;
      if (!doc.getElementById('builder-embed-style')) {
        var st = doc.createElement('style');
        st.id = 'builder-embed-style';
        st.textContent = 'html{scroll-behavior:auto} body{background:#f6f0e1 !important;}' +
          '.demo-header,.demo-info{display:none !important;}' +
          '.demo-shell{padding:8px 0 16px !important;}' +
          '.container{width:calc(100% - 14px) !important;}' +
          '.demo-layout{display:block !important;}' +
          '.stage-card{padding:10px 10px 14px !important;border-radius:18px !important;box-shadow:none !important;border:1px solid rgba(27,42,35,.08) !important;}' +
          '.demo-note{display:none !important;}' +
          '.container{padding:0 !important;}';
        doc.head.appendChild(st);
      }
    } catch (e) { /* 跨域时忽略；同源下正常注入 */ }
  }
  activityFrame.addEventListener('load', applyEmbedStyle);

  /* ---------------- 智能客服（预置答案） ---------------- */
  function getChatQA() {
    var qs = [];
    qs.push({ id: 'hours', q: '营业时间 / 地址？', a: '营业时间：每天 10:00—22:00。\n地址：青禾茶铺（样板店）· 街角店（样板地址）。\n附近有停车位，户外座位可以带宠物。' });
    if (has('menu')) qs.push({ id: 'menu', q: '菜单有什么推荐？', a: '招牌推荐：满杯鲜果茶 ¥16、草莓啵啵 ¥18、椰椰清补凉 ¥17。\n点底部「点单」可以分类查看、加购自提。' });
    if (has('reserve')) qs.push({ id: 'reserve', q: '怎么预约？', a: '点底部「预约」→ 选日期、到店时间、人数 → 提交预约。\n样板演示不会发送到真实门店；正式项目可设置时段、人数上限与确认通知。' });
    if (has('member')) qs.push({ id: 'member', q: '会员积分怎么用？', a: '消费 1 元积 1 分，积分可在「会员」中心兑换小料券、5 元券或周边。\n本样板不含储值/充值；积分兑换券需要同时选配「优惠券」模块。' });
    if (has('coupons')) qs.push({ id: 'coupons', q: '优惠券怎么核销？', a: '在「我的券」里查看已选优惠券，点「模拟核销」体验核销流程；真实核销按你的门店规则与收银/小程序配置。' });
    if (hasAct('collect')) qs.push({ id: 'collect', q: '集卡怎么玩？', a: '到店消费 1 杯得 1 次抽卡机会；集齐 5 张卡可换招牌果茶免单券，重复卡可 1:1 兑换。\n点首页「活动页」就能直接试玩。' });
    if (hasAct('wheel')) qs.push({ id: 'wheel', q: '转盘有什么奖品？', a: '样板奖品有免单券、第二杯半价、5 元无门槛券、小料券与谢谢参与；品牌、奖项和概率可在正式项目里更换。' });
    qs.push({ id: 'human', q: '能转人工吗？', a: '这是预置答案演示，不接真实人工；正式项目可按你的门店话术与知识库配置，复杂问题建议转门店确认。' });
    return qs;
  }

  function renderChat() {
    chatBubbles.innerHTML = state.chatLog.map(function (m) {
      return '<div class="ba-bubble ' + m.role + '">' + esc(m.text) + '</div>';
    }).join('');
    chatBubbles.scrollTop = chatBubbles.scrollHeight;
    state.chatQA = getChatQA();
    chatQuestions.innerHTML = state.chatQA.map(function (q) {
      return '<button type="button" class="ba-chat-q" data-chat-q="' + q.id + '">' + q.q + '</button>';
    }).join('');
  }

  function openChat() {
    if (!has('service')) return;
    closeActivity();
    closeSheet();
    chatOverlay.hidden = false;
    if (!state.chatLog.length) {
      state.chatLog.push({ role: 'bot', text: '你好，我是青禾茶铺样板店的智能客服（预置答案演示）。\n点下面的问题看看答案；正式项目会按你的门店话术与知识库配置。' });
    }
    renderChat();
  }
  function closeChat() { chatOverlay.hidden = true; }
  function askChat(qid) {
    var q = state.chatQA.filter(function (x) { return x.id === qid; })[0];
    if (!q) return;
    state.chatLog.push({ role: 'user', text: q.q });
    state.chatLog.push({ role: 'bot', text: q.a });
    renderChat();
  }
  function freeChat(text) {
    text = text.trim();
    if (!text) return;
    state.chatLog.push({ role: 'user', text: text });
    state.chatLog.push({ role: 'bot', text: '这是预置答案演示，暂不识别自由输入；点上面的常见问题看答案。\n正式项目可按你的门店知识库预置更多问答，复杂问题转门店确认。' });
    state.chatLog = state.chatLog.slice(-10);
    renderChat();
  }

  /* ---------------- 选配清单 ---------------- */
  function buildEstimate() {
    var pages = activeModuleKeys().filter(function (k) { return k !== 'service'; });
    var acts = activeActivityKeys();
    var lines = [];
    var total = 0;
    if (pages.length) {
      lines.push({ label: '小程序页面（模板/合作方，按范围）', price: '3,999 元起' });
      total += 3999;
    }
    if (has('service')) {
      lines.push({ label: '智能客服（预置答案）', price: '499 元/月起' });
      total += 499;
    }
    if (acts.length) {
      lines.push({ label: '活动页 × ' + acts.length + ' 个（模板改造）', price: '1,999 元起/个' });
      total += acts.length * 1999;
    }
    lines.push({ label: '维护（可选，未计入估算）', price: '500～1,000 元/月' });
    lines.push({ label: '储值 / 充值', price: '不包含' });
    return { lines: lines, total: total, hasPages: pages.length > 0, hasService: has('service'), actCount: acts.length };
  }

  function buildSummaryText() {
    var mods = activeModuleKeys();
    var acts = activeActivityKeys();
    var preset = PRESETS.filter(function (p) { return p.id === state.preset; })[0];
    var est = buildEstimate();
    var pageMods = mods.filter(function (k) { return k !== 'service'; });
    var lines = [];
    lines.push('【小程序选配清单 · 青禾互动】');
    lines.push('日期：' + new Date().toLocaleDateString('zh-CN'));
    lines.push('起点：' + (preset ? preset.name : '自定义选配'));
    lines.push('页面模块：' + (pageMods.length ? pageMods.map(function (k) { return PAGE_MODULES[k].name; }).join('、') : '暂无'));
    lines.push('智能客服：' + (has('service') ? '预置答案（模拟效果，不接真实 AI）' : '未选配'));
    lines.push('活动页：' + (acts.length ? acts.map(function (k) { return ACTIVITIES[k].name; }).join('、') + '（已在手机中试玩）' : '未选配'));
    lines.push('储值 / 充值：不包含');
    lines.push('参考估算：约 ¥' + est.total.toLocaleString('en-US') + ' 起（自动估算，不构成报价；' + (est.hasPages ? '页面按小程序模板/合作方 3,999 元起；' : '') + (est.hasService ? '智能客服 499 元/月起；' : '') + (est.actCount ? '活动页 1,999 元起/个；' : '') + '维护另计）');
    lines.push('备注：页面与活动页为 H5 可玩原型；真实小程序上线需主体资质、类目与商户号；最终范围与价格以确认后的报价单/合同为准。');
    return { text: lines.join('\n'), mods: mods, acts: acts, est: est };
  }

  function openSummary() {
    if (!totalSelected()) {
      toast('先选 1 个页面、客服或活动，再生成清单');
      if (state.view !== 'config' && window.innerWidth <= 980) setView('config');
      return;
    }
    var data = buildSummaryText();
    var pageMods = data.mods.filter(function (k) { return k !== 'service'; });
    var groups = '';
    if (pageMods.length) {
      groups += '<div class="summary-module-group"><div class="smg-title">页面模块</div><div class="summary-chip-list">' +
        pageMods.map(function (k) { return '<span class="summary-chip">' + PAGE_MODULES[k].icon + ' ' + PAGE_MODULES[k].name + '</span>'; }).join('') + '</div></div>';
    }
    if (has('service')) {
      groups += '<div class="summary-module-group"><div class="smg-title">智能客服</div><div class="summary-chip-list"><span class="summary-chip serv">💬 智能客服（预置答案 · 模拟效果，不接真实 AI）</span></div></div>';
    }
    if (data.acts.length) {
      groups += '<div class="summary-module-group"><div class="smg-title">活动页（手机里可玩）</div><div class="summary-chip-list">' +
        data.acts.map(function (k) { return '<span class="summary-chip act">' + ACTIVITIES[k].emoji + ' ' + ACTIVITIES[k].name + '</span>'; }).join('') + '</div></div>';
    }
    groups += '<div class="summary-module-note">· 储值 / 充值不包含；会员中心不含真实储值。' +
      (has('service') ? '<br>· 智能客服为预置问答演示，不接入真实 AI；正式项目按门店话术配置。' : '') +
      (pageMods.length ? '<br>· 真实小程序需主体资质、类目与商户号，页面用成熟模板/合作方交付。' : '') +
      '<br>· 页面与活动页为 H5 可玩原型，实际交付以确认清单为准。</div>';
    summaryModulesEl.innerHTML = groups;

    var estHtml = data.est.lines.map(function (l) {
      return '<div class="se-line"><span>' + l.label + '</span><b>' + l.price + '</b></div>';
    }).join('');
    estHtml += '<div class="se-total"><span>参考起步估算</span><b>约 ¥' + data.est.total.toLocaleString('en-US') + ' <small>起</small></b></div>' +
      '<p class="se-note">' + (data.est.hasService ? '含智能客服首月估算；' : '') + '页面/活动/素材完整度、资质与修改次数都会影响工价；自动估算仅帮助判断预算量级，不是报价，以确认后的报价单为准。</p>';
    summaryEstimateEl.innerHTML = estHtml;
    summaryNotesEl.innerHTML = '页面模块按“小程序基础 + 所选页面”的范围估算；活动页每个按模板改造估算；如需海报、数字人视频等配套物料，可另外聊。';

    summaryText.value = data.text;
    try {
      localStorage.setItem('qh_builder_summary', data.text);
      localStorage.setItem('qh_builder_modules', JSON.stringify({ modules: data.mods, activities: data.acts, total: data.est.total }));
    } catch (e) { /* ignore */ }
    summaryModal.hidden = false;
  }
  function closeSummary() { summaryModal.hidden = true; }

  function copySummary() {
    var text = summaryText.value;
    if (!text) return;
    if (window.QH && window.QH.copyText) {
      window.QH.copyText(text, '已复制选配清单，可粘贴到闲鱼 / 微信');
    } else {
      summaryText.select();
      try { document.execCommand('copy'); toast('已复制选配清单'); } catch (e) { toast('复制失败，请手动复制'); }
    }
  }

  /* ---------------- 移动端视图切换 ---------------- */
  function setView(view) {
    state.view = view;
    root.classList.toggle('show-preview', view === 'preview');
    if (mobileTabs) mobileTabs.querySelectorAll('[data-bview]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-bview') === view);
    });
    if (window.innerWidth <= 980) {
      var target = view === 'preview' ? document.getElementById('builderPreview') : document.querySelector('.builder-panel');
      if (target && target.scrollIntoView) {
        try { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { target.scrollIntoView(); }
      }
    }
  }

  /* ---------------- 事件 ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a, label, [data-close-summary], [data-close-builder-sheet]');
    if (!t) return;

    if (t.hasAttribute('data-preset')) { applyPreset(t.getAttribute('data-preset')); return; }
    if (t.id === 'resetBuilder') { resetBuilder(); return; }
    if (t.hasAttribute('data-bview')) { setView(t.getAttribute('data-bview')); return; }
    if (t.id === 'previewBackBtn') { setView('config'); return; }
    if (t.id === 'openSummaryBtn') { openSummary(); return; }
    if (t.id === 'summaryClose' || t.id === 'summaryBackBtn' || t.hasAttribute('data-close-summary')) { closeSummary(); return; }
    if (t.id === 'summaryCopyBtn') { copySummary(); return; }
    if (t.id === 'summaryToIntake') {
      try { if (summaryText.value) localStorage.setItem('qh_builder_summary', summaryText.value); } catch (err) {}
      return;
    }
    if (t.id === 'builderSheetClose' || t.hasAttribute('data-close-builder-sheet')) { closeSheet(); return; }
    if (t.hasAttribute('data-close-overlay')) {
      if (t.getAttribute('data-close-overlay') === 'activity') closeActivity(); else closeChat();
      return;
    }
    if (t.hasAttribute('data-focus-config')) {
      if (window.innerWidth <= 980) setView('config');
      var pm = document.getElementById('pageModules');
      if (pm && pm.scrollIntoView) { try { pm.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (err) { pm.scrollIntoView(); } }
      return;
    }

    if (t.id === 'serviceFab' || t.hasAttribute('data-open-chat')) { openChat(); return; }
    if (t.hasAttribute('data-open-activity')) { openActivity(t.getAttribute('data-open-activity')); return; }
    if (t.hasAttribute('data-switch-activity')) { openActivity(t.getAttribute('data-switch-activity')); return; }
    if (t.hasAttribute('data-chat-q')) { askChat(t.getAttribute('data-chat-q')); return; }

    if (t.hasAttribute('data-tab')) { switchScreen(t.getAttribute('data-tab')); return; }
    if (t.hasAttribute('data-go')) { switchScreen(t.getAttribute('data-go')); return; }
    if (t.hasAttribute('data-add')) { addToCart(t.getAttribute('data-add')); return; }
    if (t.hasAttribute('data-cat')) { state.activeCat = t.getAttribute('data-cat'); renderOrder(); return; }
    if (t.hasAttribute('data-checkout')) { openCheckout(); return; }
    if (t.hasAttribute('data-submit-order')) { submitOrder(); return; }
    if (t.hasAttribute('data-pickup-time')) {
      state.pickupTime = t.getAttribute('data-pickup-time');
      sheetContent.querySelectorAll('[data-pickup-time]').forEach(function (b) { b.classList.toggle('active', b === t); });
      return;
    }
    if (t.hasAttribute('data-sheet-go')) {
      var target = t.getAttribute('data-sheet-go');
      closeSheet();
      switchScreen(target);
      return;
    }
    if (t.hasAttribute('data-reserve-date') || t.hasAttribute('data-reserve-time') || t.hasAttribute('data-reserve-people')) {
      var attr = t.hasAttribute('data-reserve-date') ? 'date' : (t.hasAttribute('data-reserve-time') ? 'time' : 'people');
      state.reserve[attr] = t.getAttribute('data-reserve-' + attr);
      screens.reserve.querySelectorAll('[data-reserve-' + attr + ']').forEach(function (b) { b.classList.toggle('active', b === t); });
      return;
    }
    if (t.hasAttribute('data-reserve-submit')) { submitReserve(); return; }
    if (t.hasAttribute('data-member-code')) { openMemberCode(); return; }
    if (t.hasAttribute('data-exchange')) { exchange(t.getAttribute('data-exchange')); return; }
    if (t.hasAttribute('data-coupon-use')) { useCoupon(parseInt(t.getAttribute('data-coupon-use'), 10)); return; }
  });

  pageModulesBox.addEventListener('change', function (e) {
    var input = e.target.closest('input[data-module]');
    if (!input) return;
    var key = input.getAttribute('data-module');
    if (input.checked) state.modules[key] = true; else delete state.modules[key];
    state.preset = null;
    if (!screenExists(state.screen)) state.screen = 'home';
    if (key === 'service' && !state.modules.service) closeChat();
    if (!chatOverlay.hidden) renderChat();
    syncPreview();
    renderConfig();
    if (input.checked) toast('已加入：' + PAGE_MODULES[key].name);
  });

  activityModulesBox.addEventListener('change', function (e) {
    var input = e.target.closest('input[data-activity]');
    if (!input) return;
    var key = input.getAttribute('data-activity');
    if (input.checked) state.activities[key] = true; else delete state.activities[key];
    state.preset = null;
    if (state.activeActivity && !state.activities[state.activeActivity]) {
      var remaining = activeActivityKeys();
      if (remaining.length) openActivity(remaining[0]); else closeActivity();
    } else {
      renderActivitySwitch();
    }
    if (chatOverlay.hidden === false) renderChat();
    syncPreview();
    renderConfig();
    if (input.checked) toast('已加入活动页：' + ACTIVITIES[key].name + '（手机里可玩）');
  });

  phone.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'reserveNote') state.reserve.note = e.target.value;
  });

  chatForm.addEventListener('submit', function (e) {
    e.preventDefault();
    freeChat(chatInput.value);
    chatInput.value = '';
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!summaryModal.hidden) closeSummary();
    else if (!chatOverlay.hidden) closeChat();
    else if (!activityOverlay.hidden) closeActivity();
    else if (!sheet.hidden) closeSheet();
  });

  // 初始化：默认套用“茶饮 / 烘焙 · 开张活动版”
  applyPreset('tea', true);
})();
