/* 青禾互动 · 门店幸运大转盘 Demo 2.0 */
(function () {
  'use strict';

  var STORAGE_KEY = 'qh_wheel_demo_v2';
  var canvas = document.getElementById('wheelCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var stage = document.getElementById('wheelStage');
  var spinBtn = document.getElementById('spinBtn');
  var spinSub = document.getElementById('spinSub');
  var chanceLabel = document.getElementById('chanceLabel');
  var historyList = document.getElementById('historyList');
  var presetRow = document.getElementById('presetRow');
  var prizeList = document.getElementById('prizeList');
  var brandNameEl = document.getElementById('brandName');
  var brandSubEl = document.getElementById('brandSub');
  var wheelLogo = document.getElementById('wheelLogo');
  var cfgBrand = document.getElementById('cfgBrand');
  var cfgChances = document.getElementById('cfgChances');

  // stock：奖品库存；-1 表示不限量
  var PRESETS = [
    {
      id: 'tea',
      btn: '青禾茶铺',
      title: '门店幸运大转盘',
      brand: '青禾茶铺',
      sub: '秋日新品 · 幸运转盘',
      logo: '禾',
      prefix: 'QH',
      vars: { main: '#1f5a44', accent: '#ea7440', soft: '#c9e265', bg: '#fbf2df', text: '#1f5a44' },
      colors: ['#1f5a44', '#f8e8bd', '#ea7440', '#d5e886', '#2e7359', '#f4d5a3'],
      prizes: [
        { label: '招牌免单', emoji: '🧋', name: '招牌果茶免单', desc: '凭券码到店可免费兑换一杯招牌果茶。', weight: 2, type: 'prize', stock: 2 },
        { label: '第二杯半价', emoji: '🥤', name: '第二杯半价', desc: '凭券码到店购买两杯，第二杯享半价。', weight: 8, type: 'prize', stock: 10 },
        { label: '5元券', emoji: '🎟️', name: '5 元无门槛券', desc: '凭券码到店消费立减 5 元，无门槛。', weight: 15, type: 'prize', stock: 30 },
        { label: '小料免费', emoji: '🍮', name: '小料免费券', desc: '凭券码到店可免费加一份小料。', weight: 20, type: 'prize', stock: 30 },
        { label: '再来一次', emoji: '🔄', name: '再来一次', desc: '手气不错，这次不消耗抽奖次数，再转一次吧。', weight: 10, type: 'again', stock: -1 },
        { label: '谢谢参与', emoji: '🍃', name: '谢谢参与', desc: '这次没抽中，明天再来试试手气吧。', weight: 45, type: 'none', stock: -1 }
      ]
    },
    {
      id: 'bakery',
      btn: '暖阳烘焙',
      title: '周末面包日 · 幸运转盘',
      brand: '暖阳烘焙',
      sub: '周末面包日 · 好运转盘',
      logo: '阳',
      prefix: 'NY',
      vars: { main: '#7b4a24', accent: '#e58a3a', soft: '#f4d28e', bg: '#fbf0dd', text: '#6a3d1c' },
      colors: ['#7b4a24', '#f7e2b3', '#e58a3a', '#f3c779', '#9c6334', '#fae9c9'],
      prizes: [
        { label: '蛋糕免单', emoji: '🎂', name: '6 寸蛋糕免单', desc: '凭券码到店可免费兑换一个 6 寸蛋糕（需提前 1 天预约）。', weight: 2, type: 'prize', stock: 2 },
        { label: '买二送一', emoji: '🥐', name: '面包买二送一', desc: '凭券码到店购买面包，买二送一（价低者免单）。', weight: 10, type: 'prize', stock: 10 },
        { label: '8元抵用券', emoji: '🎟️', name: '8 元抵用券', desc: '凭券码到店消费满 20 元立减 8 元。', weight: 18, type: 'prize', stock: 30 },
        { label: '曲奇试吃', emoji: '🍪', name: '曲奇试吃券', desc: '凭券码到店可领取曲奇试吃装一份。', weight: 20, type: 'prize', stock: 30 },
        { label: '再来一次', emoji: '🔄', name: '再来一次', desc: '这次不消耗抽奖次数，再转一次吧。', weight: 10, type: 'again', stock: -1 },
        { label: '谢谢参与', emoji: '🥖', name: '谢谢参与', desc: '这次没抽中，明天再来试试手气吧。', weight: 40, type: 'none', stock: -1 }
      ]
    },
    {
      id: 'beauty',
      btn: '森屿美甲',
      title: '会员日 · 幸运抽奖',
      brand: '森屿美甲',
      sub: '会员日 · 幸运抽奖',
      logo: '森',
      prefix: 'SY',
      vars: { main: '#5c3a52', accent: '#d97a67', soft: '#d9e7bd', bg: '#f8efe9', text: '#4d2f45' },
      colors: ['#5c3a52', '#f7dfd6', '#d97a67', '#d9e7bd', '#7c526f', '#f3ead0'],
      prizes: [
        { label: '单色免单', emoji: '💅', name: '单色美甲免单', desc: '凭券码到店可免费做一次单色美甲（需提前预约）。', weight: 2, type: 'prize', stock: 2 },
        { label: '款式8折', emoji: '✨', name: '款式 8 折券', desc: '凭券码到店做款式美甲可享 8 折优惠。', weight: 10, type: 'prize', stock: 10 },
        { label: '20元券', emoji: '🎟️', name: '20 元抵用券', desc: '凭券码到店消费满 100 元立减 20 元。', weight: 18, type: 'prize', stock: 20 },
        { label: '手护体验', emoji: '🧴', name: '手部护理体验券', desc: '凭券码到店可体验一次基础手部护理。', weight: 18, type: 'prize', stock: 20 },
        { label: '再来一次', emoji: '🔄', name: '再来一次', desc: '这次不消耗抽奖次数，再转一次吧。', weight: 10, type: 'again', stock: -1 },
        { label: '谢谢参与', emoji: '🌿', name: '谢谢参与', desc: '这次没抽中，明天再来试试手气吧。', weight: 42, type: 'none', stock: -1 }
      ]
    }
  ];

  /* ---------- 状态 ---------- */
  var today = new Date().toISOString().slice(0, 10);
  var state = loadState();
  var presetId = state.presetId || 'tea';
  if (!PRESETS.some(function (p) { return p.id === presetId; })) presetId = 'tea';
  var rotation = 0.35;
  var spinning = false;

  function initialStock(p) {
    return p.prizes.map(function (x) { return typeof x.stock === 'number' ? x.stock : -1; });
  }
  function defaultPresetState(p) {
    return { chances: 3, chancesMax: 3, brandOverride: '', history: [], stock: initialStock(p) };
  }
  function loadState() {
    var fallback = { presetId: 'tea', day: today, byPreset: {} };
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return fallback;
      if (!raw.byPreset) raw.byPreset = {};
      if (raw.day !== today) {
        Object.keys(raw.byPreset).forEach(function (k) {
          var ps = raw.byPreset[k];
          if (ps && typeof ps.chancesMax === 'number') ps.chances = ps.chancesMax;
          else if (ps) ps.chances = 3;
        });
        raw.day = today;
      }
      return raw;
    } catch (e) { return fallback; }
  }
  function saveState() {
    state.presetId = presetId;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }
  function preset() {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === presetId) return PRESETS[i];
    return PRESETS[0];
  }
  function currentPS() {
    var p = preset();
    if (!state.byPreset[presetId]) state.byPreset[presetId] = defaultPresetState(p);
    var ps = state.byPreset[presetId];
    if (typeof ps.chances !== 'number') ps.chances = 3;
    if (typeof ps.chancesMax !== 'number') ps.chancesMax = 3;
    if (typeof ps.brandOverride !== 'string') ps.brandOverride = '';
    if (!Array.isArray(ps.history)) ps.history = [];
    if (!Array.isArray(ps.stock) || ps.stock.length !== p.prizes.length) ps.stock = initialStock(p);
    return ps;
  }

  /* ---------- 绘制转盘 ---------- */
  var SIZE = 800;
  var CX = SIZE / 2, CY = SIZE / 2;
  var SECTOR_R = 340, RING_R = 384;

  function hexToRgb(hex) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function textColor(hex) {
    var rgb = hexToRgb(hex);
    var lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    return lum > 0.62 ? '#1b2a23' : '#fffdf8';
  }

  function drawWheel() {
    var p = preset();
    var n = p.prizes.length;
    var seg = (Math.PI * 2) / n;
    ctx.clearRect(0, 0, SIZE, SIZE);

    ctx.save();
    ctx.shadowColor = 'rgba(20, 62, 47, 0.22)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.arc(CX, CY, RING_R, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf8';
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(CX, CY, RING_R - 5, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf8';
    ctx.fill();

    var dots = 28;
    for (var d = 0; d < dots; d++) {
      var a = (d / dots) * Math.PI * 2 + rotation * 0.12;
      var dx = CX + Math.cos(a) * (RING_R - 22);
      var dy = CY + Math.sin(a) * (RING_R - 22);
      ctx.beginPath();
      ctx.arc(dx, dy, 5.2, 0, Math.PI * 2);
      ctx.fillStyle = d % 2 === 0 ? p.vars.accent : p.vars.soft;
      ctx.fill();
    }

    for (var i = 0; i < n; i++) {
      var center = -Math.PI / 2 + rotation + i * seg;
      var start = center - seg / 2;
      var color = p.colors[i % p.colors.length];
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.arc(CX, CY, SECTOR_R, start, center + seg / 2);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(255, 253, 248, 0.92)';
      ctx.stroke();

      ctx.save();
      ctx.translate(CX, CY);
      ctx.rotate(center + Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = textColor(color);
      ctx.font = '44px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.fillText(p.prizes[i].emoji, 0, -258);
      ctx.font = '700 25px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
      ctx.fillText(p.prizes[i].label, 0, -180);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(CX, CY, SECTOR_R, 0, Math.PI * 2);
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(255, 253, 248, 0.9)';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(CX, CY, 118, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf8';
    ctx.shadowColor = 'rgba(20, 62, 47, 0.18)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 5;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 6;
    ctx.strokeStyle = p.vars.main;
    ctx.stroke();
  }

  /* ---------- 界面渲染 ---------- */
  function displayBrand() {
    var p = preset();
    var ps = currentPS();
    return (ps.brandOverride && ps.brandOverride.trim()) || p.brand;
  }

  function applyTheme() {
    var p = preset();
    var ps = currentPS();
    var brand = displayBrand();
    stage.style.setProperty('--st-main', p.vars.main);
    stage.style.setProperty('--st-accent', p.vars.accent);
    stage.style.setProperty('--st-soft', p.vars.soft);
    stage.style.setProperty('--st-bg', p.vars.bg);
    stage.style.setProperty('--st-text', p.vars.text);
    brandNameEl.textContent = brand;
    brandSubEl.textContent = p.sub;
    wheelLogo.textContent = brand.charAt(0) || p.logo;
    document.getElementById('stageTitle').textContent = p.title;
    document.title = p.title + ' Demo · 青禾互动';
    cfgBrand.value = brand;
    cfgChances.value = ps.chancesMax;
  }

  function renderPresets() {
    presetRow.innerHTML = '';
    PRESETS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'preset-btn' + (p.id === presetId ? ' active' : '');
      b.textContent = p.btn;
      b.addEventListener('click', function () {
        if (spinning || p.id === presetId) return;
        presetId = p.id;
        state.presetId = presetId;
        saveState();
        renderAll();
        window.QH && window.QH.toast('已切换到「' + displayBrand() + '」场景');
      });
      presetRow.appendChild(b);
    });
  }

  function renderPrizes() {
    var p = preset();
    var ps = currentPS();
    prizeList.innerHTML = '';
    var total = p.prizes.reduce(function (s, x) { return s + x.weight; }, 0);
    p.prizes.forEach(function (x, i) {
      var stock = ps.stock[i];
      var out = x.type === 'prize' && stock === 0;
      var stockText = x.type === 'prize' ? (out ? '已抽完' : '剩 ' + stock) : '不限';
      var row = document.createElement('div');
      row.className = 'prize-row' + (out ? ' out' : '');
      row.innerHTML = '<span class="p-name"><span>' + x.emoji + '</span>' + escapeHtml(x.name) + '</span>' +
        '<span class="p-prob">' + (x.weight / total * 100).toFixed(0) + '% · ' + stockText + '</span>';
      prizeList.appendChild(row);
    });
  }

  function renderHistory() {
    var ps = currentPS();
    historyList.innerHTML = '';
    if (!ps.history.length) {
      var li = document.createElement('li');
      li.className = 'empty';
      li.textContent = '还没有记录，先转一次试试。';
      historyList.appendChild(li);
      return;
    }
    ps.history.slice(0, 5).forEach(function (h, idx) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="h-left"><span class="h-emoji">' + h.emoji + '</span><span><b>' + escapeHtml(h.name) + '</b><small>' + (h.time || '') + '</small></span></span>';
      if (h.code) {
        var right = document.createElement('span');
        right.className = 'h-right';
        right.innerHTML = '<code class="h-code">' + escapeHtml(h.code) + '</code>';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'redeem-btn' + (h.used ? ' used' : '');
        btn.textContent = h.used ? '已核销' : '模拟核销';
        btn.disabled = !!h.used;
        btn.addEventListener('click', function () {
          if (h.used) return;
          h.used = true;
          saveState();
          renderHistory();
          window.QH && window.QH.toast('已模拟核销：' + h.code);
        });
        right.appendChild(btn);
        li.appendChild(right);
      }
      historyList.appendChild(li);
    });
  }

  function updateChanceUI() {
    var ps = currentPS();
    chanceLabel.textContent = ps.chances > 0 ? '今日剩余 ' + ps.chances + ' / ' + ps.chancesMax + ' 次' : '今日次数已用完';
    if (spinning) {
      spinBtn.disabled = true;
      spinBtn.firstChild.nodeValue = '转动中';
      spinSub.textContent = '好运正在转圈';
      return;
    }
    if (ps.chances <= 0) {
      spinBtn.disabled = true;
      spinBtn.firstChild.nodeValue = '明天再来';
      spinSub.textContent = '可点下方重置演示';
    } else {
      spinBtn.disabled = false;
      spinBtn.firstChild.nodeValue = '开始抽奖';
      spinSub.textContent = '点我转一下';
    }
  }

  function renderAll() {
    applyTheme();
    renderPresets();
    renderPrizes();
    renderHistory();
    updateChanceUI();
    drawWheel();
  }

  /* ---------- 抽奖逻辑 ---------- */
  function pickPrize(p, ps) {
    var candidates = [];
    var total = 0;
    p.prizes.forEach(function (x, i) {
      if (x.type === 'prize' && ps.stock[i] === 0) return;
      candidates.push(i);
      total += x.weight;
    });
    var r = Math.random() * total;
    for (var k = 0; k < candidates.length; k++) {
      var idx = candidates[k];
      r -= p.prizes[idx].weight;
      if (r < 0) return idx;
    }
    return candidates[candidates.length - 1];
  }
  function easeOutQuart(t) { return 1 - Math.pow(1 - t, 4); }
  function makeCode(prefix) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var s = '';
    for (var i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return prefix + '-' + s;
  }
  function nowTime() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function spin() {
    if (spinning) return;
    var ps = currentPS();
    if (ps.chances <= 0) {
      window.QH && window.QH.toast('今日次数已用完，可点「重置演示」');
      return;
    }
    var p = preset();
    spinning = true;
    ps.chances -= 1;
    updateChanceUI();

    var idx = pickPrize(p, ps);
    var prize = p.prizes[idx];
    var n = p.prizes.length;
    var seg = (Math.PI * 2) / n;
    var jitter = (Math.random() * 0.56 - 0.28) * seg;
    var targetMod = ((-idx * seg + jitter) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    var start = rotation;
    var startMod = ((start % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    var delta = ((targetMod - startMod) + Math.PI * 2) % (Math.PI * 2);
    var totalRot = start + Math.PI * 2 * 5 + delta;
    var duration = 4300;
    var t0 = performance.now();

    function frame(now) {
      var t = Math.min(1, (now - t0) / duration);
      rotation = start + (totalRot - start) * easeOutQuart(t);
      drawWheel();
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        rotation = totalRot;
        drawWheel();
        spinning = false;
        finishSpin(idx, prize);
      }
    }
    requestAnimationFrame(frame);
  }

  function finishSpin(idx, prize) {
    var p = preset();
    var ps = currentPS();
    if (prize.type === 'again') ps.chances = Math.min(ps.chancesMax, ps.chances + 1);
    var code = '';
    if (prize.type === 'prize') {
      if (ps.stock[idx] > 0) ps.stock[idx] -= 1;
      code = makeCode(p.prefix);
    }
    ps.history.unshift({
      name: prize.name,
      emoji: prize.emoji,
      code: code,
      time: nowTime(),
      used: false
    });
    if (ps.history.length > 20) ps.history.length = 20;
    saveState();
    renderPrizes();
    renderHistory();
    updateChanceUI();

    document.getElementById('resultEmoji').textContent = prize.emoji;
    document.getElementById('resultTitle').textContent = prize.type === 'none' ? '差一点点' : (prize.type === 'again' ? '再来一次！' : '恭喜中奖');
    var desc = prize.desc;
    if (prize.type === 'again') desc += '（本次未消耗次数）';
    document.getElementById('resultDesc').textContent = desc;
    var couponEl = document.getElementById('couponCode');
    var copyBtn = document.getElementById('copyCouponBtn');
    if (code) {
      couponEl.hidden = false;
      couponEl.textContent = code;
      copyBtn.hidden = false;
      copyBtn.textContent = '复制券码';
      copyBtn.onclick = function () { window.QH && window.QH.copyText(code, '券码已复制：' + code); };
    } else {
      couponEl.hidden = true;
      copyBtn.hidden = true;
    }
    var againBtn = document.getElementById('againBtn');
    if (ps.chances > 0) {
      againBtn.disabled = false;
      againBtn.textContent = '再抽一次';
      againBtn.onclick = function () { closeModal(); spin(); };
    } else {
      againBtn.disabled = true;
      againBtn.textContent = '今日次数已用完';
    }
    document.getElementById('resultModal').classList.add('open');
    if (prize.type !== 'none') confetti();
  }

  function closeModal() {
    document.getElementById('resultModal').classList.remove('open');
  }

  function confetti() {
    var layer = document.getElementById('confettiLayer');
    var colors = ['#c9e265', '#ea7440', '#f2c14e', '#1f5a44', '#f7e4b8', '#d97a67'];
    for (var i = 0; i < 34; i++) {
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

  /* ---------- 商家配置 ---------- */
  cfgBrand.addEventListener('input', function () {
    var ps = currentPS();
    var val = cfgBrand.value.trim();
    ps.brandOverride = val;
    saveState();
    brandNameEl.textContent = val || preset().brand;
    wheelLogo.textContent = (val || preset().brand).charAt(0);
  });
  cfgChances.addEventListener('change', function () {
    if (spinning) { cfgChances.value = currentPS().chancesMax; return; }
    var ps = currentPS();
    var v = parseInt(cfgChances.value, 10);
    if (isNaN(v)) v = 3;
    v = Math.max(1, Math.min(9, v));
    ps.chancesMax = v;
    ps.chances = v;
    saveState();
    cfgChances.value = v;
    updateChanceUI();
    window.QH && window.QH.toast('每日次数已改为 ' + v + ' 次（已重置当前次数）');
  });

  /* ---------- 事件绑定 ---------- */
  spinBtn.addEventListener('click', spin);
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('closeResultBtn').addEventListener('click', closeModal);
  document.getElementById('resultModal').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });
  document.getElementById('resetBtn').addEventListener('click', function () {
    if (spinning) return;
    state.byPreset[presetId] = defaultPresetState(preset());
    saveState();
    renderAll();
    closeModal();
    window.QH && window.QH.toast('已重置本场景的次数、库存与记录');
  });

  renderAll();
})();
