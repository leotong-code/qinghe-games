/* 青禾互动 · 集卡有礼 Demo */
(function () {
  'use strict';

  var album = document.getElementById('album');
  if (!album) return;

  var CARDS = [
    { id: 'lemon', emoji: '🍋', name: '柠檬卡', rarity: '普通', tier: 'common', weight: 24 },
    { id: 'strawberry', emoji: '🍓', name: '草莓卡', rarity: '普通', tier: 'common', weight: 23 },
    { id: 'peach', emoji: '🍑', name: '蜜桃卡', rarity: '普通', tier: 'common', weight: 22 },
    { id: 'coconut', emoji: '🥥', name: '椰椰卡', rarity: '稀有', tier: 'rare', weight: 19 },
    { id: 'signature', emoji: '🧋', name: '招牌卡', rarity: '稀有', tier: 'rare', weight: 12 }
  ];
  var TASKS = { share: '分享活动', visit: '浏览门店', friend: '好友助力' };

  var chanceEl = document.getElementById('collectChance');
  var barEl = document.getElementById('collectBar');
  var progressEl = document.getElementById('collectProgressText');
  var drawBtn = document.getElementById('collectDraw');
  var resultEl = document.getElementById('collectResult');
  var dupInfoEl = document.getElementById('dupInfo');
  var exchangeBtn = document.getElementById('exchangeBtn');
  var rewardEl = document.getElementById('collectReward');
  var claimBtn = document.getElementById('claimBtn');
  var resetBtn = document.getElementById('collectReset');
  var modal = document.getElementById('collectModal');

  var state = {
    chances: 2,
    owned: {},
    dupes: {},
    duplicates: 0,
    tasks: { share: false, visit: false, friend: false },
    claimed: false,
    code: '',
    justOwned: null,
    justDup: null,
    busy: false,
    celebrated: false
  };

  function totalOwned() {
    return CARDS.filter(function (c) { return state.owned[c.id]; }).length;
  }
  function isComplete() { return totalOwned() === CARDS.length; }
  function makeCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var s = '';
    for (var i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return 'CARD-' + s;
  }
  function cardById(id) {
    for (var i = 0; i < CARDS.length; i++) if (CARDS[i].id === id) return CARDS[i];
    return null;
  }

  function renderCardList() {
    var total = CARDS.reduce(function (s, c) { return s + c.weight; }, 0);
    document.getElementById('collectCardList').innerHTML = CARDS.map(function (c) {
      return '<div class="prize-row"><span class="p-name"><span>' + c.emoji + '</span>' + c.name + ' <small style="color:var(--muted);font-weight:400">' + c.rarity + '</small></span><span class="p-prob">' + (c.weight / total * 100).toFixed(0) + '%</span></div>';
    }).join('');
  }

  function renderAlbum() {
    album.innerHTML = CARDS.map(function (c) {
      var owned = !!state.owned[c.id];
      var d = state.dupes[c.id] || 0;
      var cls = 'album-card tier-' + c.tier + (owned ? ' owned' : '') +
        (state.justOwned === c.id ? ' just-owned' : '') + (state.justDup === c.id ? ' dupe-flash' : '');
      if (!owned) {
        return '<div class="' + cls + '" data-card="' + c.id + '" aria-label="' + c.name + '，待收集">' +
          '<span class="ac-q">?</span><span class="ac-name">待收集</span><span class="ac-rarity">' + c.rarity + '</span></div>';
      }
      return '<div class="' + cls + '" data-card="' + c.id + '" aria-label="' + c.name + '，已收集">' +
        '<span class="ac-emoji">' + c.emoji + '</span><span class="ac-name">' + c.name + '</span>' +
        '<span class="ac-rarity">' + c.rarity + '</span>' +
        (d ? '<span class="ac-dup">重复 ×' + d + '</span>' : '<span class="ac-check">✓</span>') +
      '</div>';
    }).join('');
  }

  function updateUI() {
    var owned = totalOwned();
    var complete = owned === CARDS.length;
    chanceEl.textContent = '抽卡机会 ' + state.chances;
    barEl.style.width = (owned / CARDS.length * 100) + '%';
    progressEl.textContent = '已集齐 ' + owned + ' / ' + CARDS.length;
    if (complete) {
      drawBtn.disabled = true;
      drawBtn.textContent = '已集齐全部卡片';
    } else if (state.chances <= 0) {
      drawBtn.disabled = true;
      drawBtn.textContent = '机会用完了';
    } else {
      drawBtn.disabled = false;
      drawBtn.textContent = '抽一张卡（剩 ' + state.chances + ' 次）';
    }
    dupInfoEl.textContent = '重复卡：' + state.duplicates + ' 张';
    exchangeBtn.disabled = state.duplicates <= 0 || complete;
    exchangeBtn.textContent = state.duplicates > 0 ? '用 1 张重复卡换未收集卡' : '暂无重复卡可兑换';

    document.querySelectorAll('.task-btn').forEach(function (btn) {
      var key = btn.getAttribute('data-task');
      var done = !!state.tasks[key];
      btn.disabled = done || complete;
      btn.classList.toggle('done', done);
      btn.innerHTML = TASKS[key] + ' <span>' + (done ? '已完成 ✓' : '+1 次') + '</span>';
    });

    rewardEl.hidden = !complete;
    claimBtn.disabled = state.claimed;
    claimBtn.textContent = state.claimed ? '已领取' : '领取奖励';
    document.getElementById('rewardTitle').textContent = state.claimed ? '🎉 奖励已领取' : '🎉 5 张卡集齐啦！';
    document.getElementById('rewardDesc').textContent = state.claimed ? '券码：' + state.code + '（可在弹窗中复制）' : '可领取「招牌果茶免单券」一张';
  }

  function renderAll() {
    renderAlbum();
    updateUI();
  }

  function confetti() {
    var layer = document.getElementById('collectConfetti');
    var colors = ['#c9e265', '#ea7440', '#f2c14e', '#1f5a44', '#f7e4b8', '#d97a67'];
    for (var i = 0; i < 30; i++) {
      var el = document.createElement('i');
      el.className = 'confetti';
      el.style.left = (Math.random() * 100) + 'vw';
      el.style.top = '-20px';
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
      el.style.setProperty('--rot', (Math.random() * 900 - 300) + 'deg');
      el.style.setProperty('--dur', (1.8 + Math.random() * 1.4) + 's');
      el.style.animationDelay = (Math.random() * 0.25) + 's';
      layer.appendChild(el);
      (function (node) { setTimeout(function () { node.remove(); }, 3600); })(el);
    }
  }

  function celebrateIfComplete() {
    if (isComplete() && !state.celebrated) {
      state.celebrated = true;
      resultEl.className = 'collect-draw-result is-new';
      resultEl.innerHTML = '<span class="res-emoji">🎉</span><div><b>5 张卡全部集齐！</b><small>点击下方「领取奖励」领券</small></div>';
      confetti();
    }
  }

  function clearAnimLater() {
    setTimeout(function () {
      state.justOwned = null;
      state.justDup = null;
      renderAlbum();
    }, 650);
  }

  function pickWeighted() {
    var total = CARDS.reduce(function (s, c) { return s + c.weight; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < CARDS.length; i++) {
      r -= CARDS[i].weight;
      if (r < 0) return CARDS[i];
    }
    return CARDS[CARDS.length - 1];
  }

  function draw() {
    if (state.busy || state.chances <= 0 || isComplete()) return;
    state.chances -= 1;
    var c = pickWeighted();
    state.justOwned = null;
    state.justDup = null;
    if (!state.owned[c.id]) {
      state.owned[c.id] = true;
      state.justOwned = c.id;
      resultEl.className = 'collect-draw-result is-new';
      resultEl.innerHTML = '<span class="res-emoji">' + c.emoji + '</span><div><b>抽到新卡：' + c.name + '！</b><small>' + c.rarity + '卡已放入图鉴</small></div>';
    } else {
      state.duplicates += 1;
      state.dupes[c.id] = (state.dupes[c.id] || 0) + 1;
      state.justDup = c.id;
      resultEl.className = 'collect-draw-result is-dup';
      resultEl.innerHTML = '<span class="res-emoji">' + c.emoji + '</span><div><b>重复卡：' + c.name + '</b><small>重复卡 +1，可用于兑换未收集卡</small></div>';
    }
    renderAll();
    celebrateIfComplete();
    clearAnimLater();
  }

  function exchange() {
    if (state.duplicates <= 0 || isComplete()) return;
    var missing = CARDS.filter(function (c) { return !state.owned[c.id]; });
    if (!missing.length) return;
    var got = missing[Math.floor(Math.random() * missing.length)];
    // 消耗某一张重复卡
    var withDupes = CARDS.filter(function (c) { return (state.dupes[c.id] || 0) > 0; });
    if (withDupes.length) {
      var donor = withDupes[Math.floor(Math.random() * withDupes.length)];
      state.dupes[donor.id] -= 1;
      if (state.dupes[donor.id] <= 0) delete state.dupes[donor.id];
    }
    state.duplicates -= 1;
    state.owned[got.id] = true;
    state.justOwned = got.id;
    state.justDup = null;
    resultEl.className = 'collect-draw-result is-new';
    resultEl.innerHTML = '<span class="res-emoji">' + got.emoji + '</span><div><b>兑换成功：' + got.name + '！</b><small>用 1 张重复卡换到未收集卡</small></div>';
    renderAll();
    celebrateIfComplete();
    clearAnimLater();
  }

  function claim() {
    if (!isComplete() || state.claimed) return;
    state.claimed = true;
    if (!state.code) state.code = makeCode();
    document.getElementById('collectModalEmoji').textContent = '🎁';
    document.getElementById('collectModalTitle').textContent = '集卡奖励已领取';
    document.getElementById('collectModalDesc').textContent = '凭下方券码到「青禾茶铺」门店可兑换招牌果茶一杯（演示券码，仅用于展示流程）。';
    document.getElementById('collectCoupon').textContent = state.code;
    modal.classList.add('open');
    updateUI();
    confetti();
  }

  function closeModal() {
    modal.classList.remove('open');
  }

  function reset() {
    state = {
      chances: 2, owned: {}, dupes: {}, duplicates: 0,
      tasks: { share: false, visit: false, friend: false },
      claimed: false, code: '', justOwned: null, justDup: null, busy: false, celebrated: false
    };
    closeModal();
    resultEl.className = 'collect-draw-result';
    resultEl.textContent = '点击「抽一张卡」开始集卡';
    renderAll();
    window.QH && window.QH.toast('已重置集卡演示');
  }

  drawBtn.addEventListener('click', draw);
  exchangeBtn.addEventListener('click', exchange);
  claimBtn.addEventListener('click', claim);
  resetBtn.addEventListener('click', reset);
  document.querySelectorAll('.task-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-task');
      if (state.tasks[key] || isComplete()) return;
      state.tasks[key] = true;
      state.chances += 1;
      resultEl.className = 'collect-draw-result';
      resultEl.innerHTML = '<span class="res-emoji">✅</span><div><b>' + TASKS[key] + '完成</b><small>获得 +1 次抽卡机会</small></div>';
      renderAll();
      window.QH && window.QH.toast('已获得 +1 次抽卡机会');
    });
  });
  document.getElementById('collectCopyBtn').addEventListener('click', function () {
    if (state.code && window.QH) window.QH.copyText(state.code, '券码已复制：' + state.code);
  });
  document.getElementById('collectModalClose').addEventListener('click', closeModal);
  document.getElementById('collectModalOk').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === this) closeModal(); });

  renderCardList();
  renderAll();
})();
