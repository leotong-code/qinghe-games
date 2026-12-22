/* 青禾互动 · 青禾茶铺承接小程序可点击原型 */
(function () {
  'use strict';

  var phone = document.getElementById('protoPhone');
  if (!phone) return;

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
  var RESERVE_DATES = ['今天 12.22', '明天 12.23', '后天 12.24'];
  var RESERVE_TIMES = ['12:00', '14:00', '18:00', '19:30'];
  var RESERVE_PEOPLE = ['1–2 人', '3–4 人', '5 人以上'];
  var PICKUP_TIMES = ['立即取（约 15 分钟）', '12:30', '13:00', '18:00'];
  var EXCHANGES = [
    { id: 'ex1', name: '小料券', cost: 300, emoji: '🍮' },
    { id: 'ex2', name: '5 元无门槛券', cost: 500, emoji: '🎟️' },
    { id: 'ex3', name: '周边杯套', cost: 800, emoji: '🎁' }
  ];
  var COLLECT_CARDS = [['🍋', '柠檬卡', true], ['🍓', '草莓卡', true], ['🍑', '蜜桃卡', false], ['🥥', '椰椰卡', false], ['🧋', '招牌卡', false]];

  var state = {
    screen: 'home',
    activeCat: 'fruit',
    seg: 'pickup',
    cart: {},
    reserve: { date: RESERVE_DATES[0], time: RESERVE_TIMES[2], people: RESERVE_PEOPLE[0], note: '' },
    pickupTime: PICKUP_TIMES[0],
    points: 1280,
    coupons: [
      { id: 'c1', title: '5 元无门槛券', desc: '全场饮品可用，不与其他优惠同享', expire: '12.31 到期', emoji: '🎟️', used: false },
      { id: 'c2', title: '第二杯半价券', desc: '同款/同价第二杯半价', expire: '12.31 到期', emoji: '🥤', used: false },
      { id: 'c3', title: '招牌果茶免单券', desc: '集卡活动奖励，指定招牌果茶一杯', expire: '1.20 到期', emoji: '🧋', used: false }
    ],
    orders: [
      { id: 'SAMPLE-001', type: 'pickup', title: '自提点单', detail: '满杯鲜果茶 ×1', total: 16, time: '今天 12:10', status: '已完成（样板记录）' }
    ]
  };

  var screens = {
    home: phone.querySelector('[data-screen="home"]'),
    order: phone.querySelector('[data-screen="order"]'),
    member: phone.querySelector('[data-screen="member"]'),
    me: phone.querySelector('[data-screen="me"]')
  };
  var scroller = phone.querySelector('.proto-screens');
  var sheet = document.getElementById('protoSheet');
  var sheetContent = document.getElementById('sheetContent');
  var cartBar = document.getElementById('cartBar');

  function money(n) { return '¥' + n; }
  function toast(msg) { window.QH && window.QH.toast(msg); }
  function prodById(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }
  function cartCount() {
    return Object.keys(state.cart).reduce(function (s, id) { return s + state.cart[id]; }, 0);
  }
  function cartTotal() {
    return Object.keys(state.cart).reduce(function (s, id) { return s + state.cart[id] * prodById(id).price; }, 0);
  }

  function productCard(p) {
    var qty = state.cart[p.id] || 0;
    return '<div class="p-product">' +
      '<div class="p-prod-emoji">' + p.emoji + '</div>' +
      '<div class="p-prod-info"><div class="p-prod-name">' + p.name + (p.badge ? ' <span class="p-tag">' + p.badge + '</span>' : '') + '</div>' +
      '<small>' + p.desc + '</small><div class="p-prod-bottom"><b>' + money(p.price) + '</b>' +
      (qty ? '<span class="p-qty">已选 ' + qty + '</span>' : '') +
      '</div></div>' +
      '<button type="button" class="p-add" data-add="' + p.id + '" aria-label="添加' + p.name + '">+</button>' +
      '</div>';
  }

  function renderHome() {
    var picks = ['fruit', 'strawberry', 'coconut'].map(function (id) { return productCard(prodById(id)); }).join('');
    document.getElementById('homeProducts').innerHTML = picks;
  }

  function renderOrder() {
    document.getElementById('orderCats').innerHTML = CATS.map(function (c) {
      return '<button type="button" class="' + (c.id === state.activeCat ? 'active' : '') + '" data-cat="' + c.id + '">' + c.name + '</button>';
    }).join('');
    var list = PRODUCTS.filter(function (p) { return p.cat === state.activeCat; });
    document.getElementById('orderProducts').innerHTML = list.map(productCard).join('');
    var count = cartCount();
    var showCart = state.seg === 'pickup' && count > 0;
    cartBar.hidden = !showCart;
    if (count > 0) {
      document.getElementById('cartTotal').textContent = money(cartTotal());
      document.getElementById('cartText').textContent = '共 ' + count + ' 件 · 到店自提';
    }
    renderReserve();
    updateSeg();
  }

  function renderReserve() {
    document.getElementById('reserveDates').innerHTML = RESERVE_DATES.map(function (d) {
      return '<button type="button" class="' + (d === state.reserve.date ? 'active' : '') + '" data-reserve-date="' + d + '">' + d + '</button>';
    }).join('');
    document.getElementById('reserveTimes').innerHTML = RESERVE_TIMES.map(function (t) {
      return '<button type="button" class="' + (t === state.reserve.time ? 'active' : '') + '" data-reserve-time="' + t + '">' + t + '</button>';
    }).join('');
    document.getElementById('reservePeople').innerHTML = RESERVE_PEOPLE.map(function (p) {
      return '<button type="button" class="' + (p === state.reserve.people ? 'active' : '') + '" data-reserve-people="' + p + '">' + p + '</button>';
    }).join('');
  }

  function updateSeg() {
    phone.querySelectorAll('[data-seg]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-seg') === state.seg);
    });
    document.getElementById('pickupPanel').hidden = state.seg !== 'pickup';
    document.getElementById('reservePanel').hidden = state.seg !== 'reserve';
    if (state.seg === 'pickup') {
      var showCart = cartCount() > 0;
      cartBar.hidden = !showCart;
    } else {
      cartBar.hidden = true;
    }
  }

  function renderMember() {
    document.getElementById('memberPoints').textContent = state.points;
    var unused = state.coupons.filter(function (c) { return !c.used; }).length;
    document.getElementById('memberCoupons').textContent = unused + ' 张优惠券';
    document.getElementById('memberCards').innerHTML = COLLECT_CARDS.map(function (c) {
      return '<div class="p-mini-card' + (c[2] ? ' owned' : '') + '"><span>' + c[0] + '</span><small>' + c[1] + '</small></div>';
    }).join('');
    document.getElementById('exchangeList').innerHTML = EXCHANGES.map(function (e) {
      return '<div class="p-exchange-row"><div><b>' + e.emoji + ' ' + e.name + '</b><small>' + e.cost + ' 积分</small></div>' +
        '<button type="button" class="p-mini-btn" data-exchange="' + e.id + '">兑换</button></div>';
    }).join('');
  }

  function renderMe() {
    var unused = state.coupons.filter(function (c) { return !c.used; }).length;
    document.getElementById('couponCount').textContent = unused + ' 张可用';
    document.getElementById('couponList').innerHTML = state.coupons.length ? state.coupons.map(function (c, idx) {
      return '<div class="p-coupon' + (c.used ? ' used' : '') + '">' +
        '<div class="p-coupon-left"><span>' + c.emoji + '</span><b>' + c.title + '</b></div>' +
        '<div class="p-coupon-mid"><small>' + c.desc + '</small><small>' + c.expire + '</small></div>' +
        '<button type="button" class="p-mini-btn' + (c.used ? ' used' : '') + '" data-coupon-use="' + idx + '"' + (c.used ? ' disabled' : '') + '>' + (c.used ? '已使用' : '模拟核销') + '</button>' +
        '</div>';
    }).join('') : '<div class="p-empty">暂无优惠券</div>';
    var orders = state.orders.slice().reverse();
    document.getElementById('orderList').innerHTML = orders.length ? orders.map(function (o) {
      return '<div class="p-order"><div class="p-row"><b>' + o.title + '</b><span class="p-status">' + o.status + '</span></div>' +
        '<div class="p-order-sub">' + o.detail + '</div>' +
        '<div class="p-order-foot"><small>' + o.time + ' · ' + o.id + '</small>' + (o.total ? '<b>' + money(o.total) + '</b>' : '') + '</div></div>';
    }).join('') : '<div class="p-empty">还没有订单，去点一杯吧</div>';
  }

  function renderAll() {
    renderHome();
    renderOrder();
    renderMember();
    renderMe();
  }

  function switchTab(tab) {
    if (!screens[tab]) return;
    state.screen = tab;
    Object.keys(screens).forEach(function (k) { screens[k].classList.toggle('active', k === tab); });
    phone.querySelectorAll('.proto-tabbar [data-tab]').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-tab') === tab); });
    if (tab === 'home') renderHome();
    if (tab === 'order') renderOrder();
    if (tab === 'member') renderMember();
    if (tab === 'me') renderMe();
    scroller.scrollTop = 0;
    closeSheet();
  }

  function setSeg(seg) {
    state.seg = seg;
    updateSeg();
  }

  function addToCart(id) {
    if (!prodById(id)) return;
    state.cart[id] = (state.cart[id] || 0) + 1;
    renderHome();
    renderOrder();
    toast('已加入购物车：' + prodById(id).name + '（样板演示）');
  }

  function openSheet(html) {
    sheetContent.innerHTML = html;
    sheet.hidden = false;
  }
  function closeSheet() {
    sheet.hidden = true;
    sheetContent.innerHTML = '';
  }

  function openCheckout() {
    if (!cartCount()) return;
    var rows = Object.keys(state.cart).map(function (id) {
      var p = prodById(id);
      return '<div class="p-sheet-row"><span>' + p.emoji + ' ' + p.name + ' ×' + state.cart[id] + '</span><b>' + money(p.price * state.cart[id]) + '</b></div>';
    }).join('');
    var html = '<h3>确认订单</h3>' +
      '<div class="p-sheet-list">' + rows + '</div>' +
      '<div class="p-sheet-total"><span>合计</span><b>' + money(cartTotal()) + '</b></div>' +
      '<div class="p-reserve-label">自提时间</div>' +
      '<div class="p-chip-row">' + PICKUP_TIMES.map(function (t) {
        return '<button type="button" class="' + (t === state.pickupTime ? 'active' : '') + '" data-pickup-time="' + t + '">' + t + '</button>';
      }).join('') + '</div>' +
      '<button type="button" class="p-btn block" id="submitOrderBtn">提交订单</button>' +
      '<p class="p-tiny">样板演示：不会产生真实支付；真实项目需接客户商户号与平台规则。</p>';
    openSheet(html);
  }

  function submitOrder() {
    if (!cartCount()) return;
    var detail = Object.keys(state.cart).map(function (id) {
      return prodById(id).name + ' ×' + state.cart[id];
    }).join('、');
    var total = cartTotal();
    var id = 'QH' + String(Math.floor(1000 + Math.random() * 9000));
    state.orders.push({ id: id, type: 'pickup', title: '自提点单', detail: detail, total: total, time: state.pickupTime, status: '待取餐' });
    state.cart = {};
    state.pickupTime = PICKUP_TIMES[0];
    renderHome();
    renderOrder();
    renderMe();
    openSheet('<div class="p-success"><div class="p-success-emoji">🎉</div><h3>下单成功</h3>' +
      '<p>订单号 ' + id + ' · 自提时间：' + state.orders[state.orders.length - 1].time + '</p>' +
      '<div class="p-sheet-total"><span>合计</span><b>' + money(total) + '</b></div>' +
      '<button type="button" class="p-btn block" data-sheet-confirm="me">查看我的订单</button>' +
      '<p class="p-tiny">样板演示订单，仅保存在当前页面。</p></div>');
  }

  function submitReserve() {
    var noteEl = document.getElementById('reserveNote');
    var note = noteEl ? noteEl.value.trim() : '';
    var id = 'R' + String(Math.floor(1000 + Math.random() * 9000));
    var detail = state.reserve.date + ' ' + state.reserve.time + ' · ' + state.reserve.people + (note ? ' · ' + note : '');
    state.orders.push({ id: id, type: 'reserve', title: '预约留座', detail: detail, total: 0, time: state.reserve.date + ' ' + state.reserve.time, status: '预约成功' });
    renderMe();
    openSheet('<div class="p-success"><div class="p-success-emoji">📅</div><h3>预约成功</h3>' +
      '<p>' + detail + '</p><p>预约号 ' + id + ' · 到店报手机号即可（样板演示）</p>' +
      '<button type="button" class="p-btn block" data-sheet-confirm="me">查看我的预约</button>' +
      '<p class="p-tiny">本原型仅作流程演示，未向真实门店发送预约。</p></div>');
  }

  function exchange(id) {
    var ex = EXCHANGES.filter(function (e) { return e.id === id; })[0];
    if (!ex) return;
    if (state.points < ex.cost) { toast('积分不足（样板演示）'); return; }
    state.points -= ex.cost;
    state.coupons.unshift({ id: 'ex-' + Date.now(), title: ex.name, desc: '积分兑换（样板演示）', expire: '12.31 到期', emoji: ex.emoji, used: false });
    renderMember();
    renderMe();
    toast('兑换成功：' + ex.name + '（样板演示）');
  }

  function useCoupon(idx) {
    var c = state.coupons[idx];
    if (!c || c.used) return;
    c.used = true;
    renderMe();
    renderMember();
    toast('已模拟核销：' + c.title + '（样板演示）');
  }

  function openMemberCode() {
    openSheet('<div class="p-success"><div class="p-success-emoji">💳</div><h3>青禾会员码</h3>' +
      '<p>到店出示会员码，享会员日第二杯半价与积分累计。</p>' +
      '<div class="p-code-box"><div class="p-code-bars"></div><b>QH · 2026 · 1222 · 8801</b><small>样板会员码 · 非真实会员信息</small></div>' +
      '<button type="button" class="p-btn block" data-close-sheet>关闭</button></div>');
  }

  function openService() {
    openSheet('<div class="p-success"><div class="p-success-emoji">💬</div><h3>联系门店</h3>' +
      '<p>营业时间：10:00—22:00<br>门店电话：400-000-0000（样板示意）<br>地址：青禾茶铺（样板店）</p>' +
      '<button type="button" class="p-btn block" data-close-sheet>知道了</button>' +
      '<p class="p-tiny">真实项目可接入企微/电话/在线客服，客服与评价回复需客户确认后使用。</p></div>');
  }

  /* ---------- 事件 ---------- */
  phone.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-close-sheet')) { closeSheet(); return; }
    if (btn.hasAttribute('data-add')) { addToCart(btn.getAttribute('data-add')); return; }
    if (btn.hasAttribute('data-tab')) { switchTab(btn.getAttribute('data-tab')); return; }
    if (btn.hasAttribute('data-go')) { switchTab(btn.getAttribute('data-go')); return; }
    if (btn.getAttribute('data-open') === 'reserve') { switchTab('order'); setSeg('reserve'); return; }
    if (btn.hasAttribute('data-seg')) { setSeg(btn.getAttribute('data-seg')); return; }
    if (btn.hasAttribute('data-cat')) { state.activeCat = btn.getAttribute('data-cat'); renderOrder(); return; }
    if (btn.hasAttribute('data-reserve-date')) { state.reserve.date = btn.getAttribute('data-reserve-date'); renderReserve(); return; }
    if (btn.hasAttribute('data-reserve-time')) { state.reserve.time = btn.getAttribute('data-reserve-time'); renderReserve(); return; }
    if (btn.hasAttribute('data-reserve-people')) { state.reserve.people = btn.getAttribute('data-reserve-people'); renderReserve(); return; }
    if (btn.id === 'checkoutBtn') { openCheckout(); return; }
    if (btn.id === 'reserveSubmit') { submitReserve(); return; }
    if (btn.id === 'submitOrderBtn') { submitOrder(); return; }
    if (btn.id === 'memberCodeBtn') { openMemberCode(); return; }
    if (btn.id === 'protoServiceBtn') { openService(); return; }
    if (btn.hasAttribute('data-exchange')) { exchange(btn.getAttribute('data-exchange')); return; }
    if (btn.hasAttribute('data-coupon-use')) { useCoupon(parseInt(btn.getAttribute('data-coupon-use'), 10)); return; }
    if (btn.hasAttribute('data-pickup-time')) {
      state.pickupTime = btn.getAttribute('data-pickup-time');
      phone.querySelectorAll('[data-pickup-time]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      return;
    }
    if (btn.hasAttribute('data-sheet-confirm')) {
      var tab = btn.getAttribute('data-sheet-confirm');
      closeSheet();
      switchTab(tab);
      return;
    }
    if (btn.hasAttribute('data-close-sheet')) { closeSheet(); return; }
  });
  document.getElementById('sheetClose').addEventListener('click', closeSheet);
  sheet.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close-sheet') || e.target.classList.contains('proto-sheet-mask')) closeSheet();
  });

  // 输入备注时保持内容
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'reserveNote') state.reserve.note = e.target.value;
  });

  renderAll();
})();
