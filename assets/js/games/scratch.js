/* 青禾互动 · 幸运刮刮乐 Demo */
(function () {
  'use strict';

  var canvas = document.getElementById('scratchCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d', { willReadFrequently: true });
  var card = document.getElementById('scratchCard');
  var prizeBox = document.getElementById('scratchPrize');
  var spEmoji = document.getElementById('spEmoji');
  var spName = document.getElementById('spName');
  var spDesc = document.getElementById('spDesc');
  var spCode = document.getElementById('spCode');
  var chanceEl = document.getElementById('scratchChance');
  var barEl = document.getElementById('scratchBar');
  var pctEl = document.getElementById('scratchPct');
  var nextBtn = document.getElementById('scratchNext');
  var revealBtn = document.getElementById('scratchReveal');
  var resetBtn = document.getElementById('scratchReset');
  var modal = document.getElementById('scratchModal');
  var prizeListEl = document.getElementById('scratchPrizeList');
  var W = canvas.width, H = canvas.height;

  var PRIZES = [
    { name: '招牌果茶免单', emoji: '🧋', desc: '凭券码到店可免费兑换一杯招牌果茶。', weight: 3, type: 'prize', tier: 0 },
    { name: '第二杯半价', emoji: '🥤', desc: '凭券码到店购买两杯，第二杯享半价。', weight: 10, type: 'prize', tier: 1 },
    { name: '5 元无门槛券', emoji: '🎟️', desc: '凭券码到店消费立减 5 元，无门槛。', weight: 20, type: 'prize', tier: 2 },
    { name: '小料免费券', emoji: '🍮', desc: '凭券码到店可免费加一份小料。', weight: 27, type: 'prize', tier: 3 },
    { name: '谢谢参与', emoji: '🍃', desc: '这张没刮中，下一张再试试手气吧。', weight: 40, type: 'none', tier: 4 }
  ];

  var state = {
    chances: 3,
    prize: null,
    code: '',
    revealed: false,
    pressing: false,
    lastPoint: null,
    lastCheck: 0,
    percent: 0
  };

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function makeCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var s = '';
    for (var i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return 'QH-' + s;
  }

  function pickPrize() {
    var total = PRIZES.reduce(function (s, p) { return s + p.weight; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < PRIZES.length; i++) {
      r -= PRIZES[i].weight;
      if (r < 0) return PRIZES[i];
    }
    return PRIZES[PRIZES.length - 1];
  }

  function renderPrizeList() {
    var total = PRIZES.reduce(function (s, p) { return s + p.weight; }, 0);
    prizeListEl.innerHTML = PRIZES.map(function (p) {
      return '<div class="prize-row"><span class="p-name"><span>' + p.emoji + '</span>' + p.name + '</span><span class="p-prob">' + (p.weight / total * 100).toFixed(0) + '%</span></div>';
    }).join('');
  }

  function updateChanceUI() {
    chanceEl.textContent = state.chances > 0 ? '今日剩余 ' + state.chances + ' 张' : '今日已刮完';
    nextBtn.disabled = !state.revealed || state.chances <= 0;
    nextBtn.textContent = state.chances > 0 ? '下一张 →' : '今日已刮完';
  }

  function updateBar(pct) {
    state.percent = pct;
    var p = Math.min(100, Math.round(pct * 100));
    barEl.style.width = p + '%';
    pctEl.textContent = '已刮开 ' + p + '%';
  }

  function initCoating() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#eef2ea');
    g.addColorStop(0.28, '#c4cec4');
    g.addColorStop(0.52, '#e4eae1');
    g.addColorStop(0.74, '#b7c3b6');
    g.addColorStop(1, '#d9e1d6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 斜向高光
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.rotate(-Math.PI / 9);
    for (var x = -W; x < W * 2; x += 72) {
      ctx.fillStyle = 'rgba(255,255,255,.24)';
      ctx.fillRect(x, -H, 22, H * 2);
    }
    ctx.restore();

    // 波点纹理
    ctx.save();
    ctx.fillStyle = 'rgba(31,90,68,.075)';
    for (var yy = 26, row = 0; yy < H; yy += 52, row++) {
      for (var xx = 26 + (row % 2 ? 26 : 0); xx < W; xx += 52) {
        ctx.beginPath();
        ctx.arc(xx, yy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 角落装饰
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#1b2a23';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '42px "Apple Color Emoji","Segoe UI Emoji",sans-serif';
    ctx.fillText('🍃', 70, 68);
    ctx.fillText('🍋', W - 68, H - 62);
    ctx.restore();

    // 居中提示
    ctx.save();
    ctx.fillStyle = 'rgba(255,253,248,.62)';
    rr(ctx, W / 2 - 210, H / 2 - 80, 420, 146, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(31,90,68,.16)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1f5a44';
    ctx.font = '800 42px "Songti SC","STSong",serif';
    ctx.fillText('刮开这里', W / 2, H / 2 - 34);
    ctx.fillStyle = '#4b6b5c';
    ctx.font = '500 19px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillText('按住鼠标或手指，刮出你的好运', W / 2, H / 2 + 18);
    ctx.fillStyle = 'rgba(31,90,68,.55)';
    ctx.font = '600 14px "PingFang SC",sans-serif';
    ctx.fillText('青禾茶铺 · 会员日限定', W / 2, H - 42);
    ctx.restore();
  }

  function getPos(e) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * canvas.width / rect.width,
      y: (e.clientY - rect.top) * canvas.height / rect.height
    };
  }

  function scratchDot(p) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  function scratchLine(a, b) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineWidth = 46;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
    scratchDot(b);
  }

  function sampleProgress() {
    try {
      var data = ctx.getImageData(0, 0, W, H).data;
      var cols = 16, rows = 10, cleared = 0, total = cols * rows;
      for (var r = 0; r < rows; r++) {
        var py = Math.floor((r + 0.5) * H / rows);
        for (var c = 0; c < cols; c++) {
          var px = Math.floor((c + 0.5) * W / cols);
          var alpha = data[(py * W + px) * 4 + 3];
          if (alpha < 40) cleared++;
        }
      }
      var pct = cleared / total;
      updateBar(pct);
      if (pct >= 0.55 && !state.revealed) revealCard();
    } catch (e) {}
  }

  function checkThrottled() {
    var now = performance.now();
    if (now - state.lastCheck < 80) return;
    state.lastCheck = now;
    sampleProgress();
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (state.revealed) return;
    e.preventDefault();
    state.pressing = true;
    state.lastPoint = getPos(e);
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    scratchDot(state.lastPoint);
    checkThrottled();
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!state.pressing || state.revealed) return;
    e.preventDefault();
    var p = getPos(e);
    if (!state.lastPoint) { state.lastPoint = p; scratchDot(p); }
    else { scratchLine(state.lastPoint, p); state.lastPoint = p; }
    checkThrottled();
  });
  function endPress() {
    if (!state.pressing) return;
    state.pressing = false;
    state.lastPoint = null;
    if (!state.revealed) sampleProgress();
  }
  canvas.addEventListener('pointerup', endPress);
  canvas.addEventListener('pointercancel', endPress);
  canvas.addEventListener('lostpointercapture', endPress);

  function confetti() {
    var layer = document.getElementById('scratchConfetti');
    var colors = ['#c9e265', '#ea7440', '#f2c14e', '#1f5a44', '#f7e4b8', '#d97a67'];
    for (var i = 0; i < 28; i++) {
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

  function revealCard() {
    if (state.revealed) return;
    state.revealed = true;
    state.pressing = false;
    card.classList.add('revealed');
    updateBar(1);
    if (state.code) {
      spCode.hidden = false;
      spCode.textContent = state.code;
    }
    if (state.chances > 0) state.chances -= 1;
    updateChanceUI();

    var p = state.prize;
    document.getElementById('scratchModalEmoji').textContent = p.emoji;
    document.getElementById('scratchModalTitle').textContent = p.type === 'none' ? '差一点点' : '恭喜中奖';
    document.getElementById('scratchModalDesc').textContent = p.desc;
    var couponEl = document.getElementById('scratchCoupon');
    var copyBtn = document.getElementById('scratchCopyBtn');
    if (state.code) {
      couponEl.hidden = false;
      couponEl.textContent = state.code;
      copyBtn.hidden = false;
      copyBtn.textContent = '复制券码';
      copyBtn.onclick = function () { window.QH && window.QH.copyText(state.code, '券码已复制：' + state.code); };
    } else {
      couponEl.hidden = true;
      copyBtn.hidden = true;
    }
    var againBtn = document.getElementById('scratchAgainBtn');
    againBtn.disabled = state.chances <= 0;
    againBtn.textContent = state.chances > 0 ? '再刮一张' : '今日已刮完';
    document.getElementById('scratchModal').classList.add('open');
    if (p.type !== 'none') confetti();
  }

  function newCard() {
    closeModal();
    state.revealed = false;
    state.pressing = false;
    state.lastPoint = null;
    state.lastCheck = 0;
    state.prize = pickPrize();
    state.code = state.prize.type === 'prize' ? makeCode() : '';
    card.classList.remove('revealed');
    prizeBox.className = 'scratch-prize tier-' + state.prize.tier;
    spEmoji.textContent = state.prize.emoji;
    spName.textContent = state.prize.name;
    spDesc.textContent = state.prize.desc;
    spCode.hidden = true;
    spCode.textContent = '';
    updateBar(0);
    initCoating();
    updateChanceUI();
  }

  function closeModal() {
    modal.classList.remove('open');
  }

  nextBtn.addEventListener('click', function () {
    if (!state.revealed || state.chances <= 0) return;
    newCard();
  });
  revealBtn.addEventListener('click', function () {
    if (state.revealed) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillRect(0, 0, W, H);
    revealCard();
  });
  resetBtn.addEventListener('click', function () {
    state.chances = 3;
    newCard();
    window.QH && window.QH.toast('已重置演示次数与刮刮卡');
  });
  document.getElementById('scratchModalClose').addEventListener('click', closeModal);
  document.getElementById('scratchCloseBtn').addEventListener('click', closeModal);
  document.getElementById('scratchAgainBtn').addEventListener('click', function () {
    if (state.chances <= 0) return;
    newCard();
  });
  modal.addEventListener('click', function (e) { if (e.target === this) closeModal(); });

  renderPrizeList();
  newCard();
})();
