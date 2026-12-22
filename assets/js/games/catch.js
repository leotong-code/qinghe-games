/* 青禾互动 · 接住好运 Demo */
(function () {
  'use strict';

  var canvas = document.getElementById('catchCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var BEST_KEY = 'qh_catch_best_v1';
  var DURATION = 30;
  var BASKET_Y = 632;
  var BASKET_W = 118;
  var BASKET_H = 54;

  var TYPES = [
    { id: 'tea', emoji: '🧋', pts: 10, weight: 30, kind: 'good' },
    { id: 'cake', emoji: '🍰', pts: 10, weight: 26, kind: 'good' },
    { id: 'gift', emoji: '🎁', pts: 20, weight: 18, kind: 'good' },
    { id: 'star', emoji: '⭐', pts: 30, weight: 8, kind: 'good' },
    { id: 'bomb', emoji: '💣', pts: 0, weight: 18, kind: 'bomb' }
  ];

  var scoreEl = document.getElementById('catchScore');
  var comboEl = document.getElementById('catchCombo');
  var livesEl = document.getElementById('catchLives');
  var timeEl = document.getElementById('catchTime');
  var overlay = document.getElementById('catchOverlay');
  var startBtn = document.getElementById('catchStart');
  var restartBtn = document.getElementById('catchRestart');
  var modal = document.getElementById('catchModal');

  var state = {
    running: false,
    score: 0,
    combo: 0,
    maxCombo: 0,
    lives: 3,
    caught: 0,
    timeLeft: DURATION,
    items: [],
    floaters: [],
    spawnTimer: 0.45,
    lastTs: 0,
    basketX: W / 2,
    targetX: W / 2,
    keys: { left: false, right: false },
    flash: 0,
    best: loadBest()
  };

  function loadBest() {
    try {
      var n = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
      return isNaN(n) ? 0 : n;
    } catch (e) { return 0; }
  }
  function saveBest() {
    try { localStorage.setItem(BEST_KEY, String(state.best)); } catch (e) {}
  }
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

  function updateHud() {
    scoreEl.textContent = state.score;
    comboEl.textContent = '×' + Math.max(1, state.combo);
    comboEl.classList.toggle('hot', state.combo >= 3);
    livesEl.textContent = '❤️'.repeat(Math.max(0, state.lives)) + '🤍'.repeat(Math.max(0, 3 - state.lives));
    timeEl.textContent = Math.ceil(Math.max(0, state.timeLeft)) + 's';
    timeEl.classList.toggle('urgent', state.timeLeft <= 5);
  }

  function startGame() {
    state.running = true;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.lives = 3;
    state.caught = 0;
    state.timeLeft = DURATION;
    state.items = [];
    state.floaters = [];
    state.spawnTimer = 0.42;
    state.lastTs = 0;
    state.basketX = W / 2;
    state.targetX = W / 2;
    state.flash = 0;
    state.keys.left = false;
    state.keys.right = false;
    overlay.classList.add('hidden');
    modal.classList.remove('open');
    startBtn.textContent = '再来一局 →';
    updateHud();
  }

  function pickType(elapsed) {
    var pool = TYPES.filter(function (t) { return !(t.id === 'bomb' && elapsed < 3.5); });
    var total = pool.reduce(function (s, t) { return s + t.weight; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < pool.length; i++) {
      r -= pool[i].weight;
      if (r < 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  function spawn(elapsed) {
    var t = pickType(elapsed);
    var x = 46 + Math.random() * (W - 92);
    var vy = 150 + elapsed * 4.6 + Math.random() * 65;
    if (vy > 370) vy = 370;
    state.items.push({
      type: t,
      x: x,
      y: -36,
      vy: vy,
      t: 0,
      seed: Math.random() * 6.28,
      sway: 10 + Math.random() * 16
    });
  }

  function addFloater(x, y, text, color) {
    state.floaters.push({ x: x, y: y, text: text, color: color, life: 0.85, max: 0.85 });
  }

  function update(dt) {
    var elapsed = DURATION - state.timeLeft;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHud();
      return endGame('时间到！');
    }
    if (state.keys.left) state.targetX -= 430 * dt;
    if (state.keys.right) state.targetX += 430 * dt;
    state.targetX = Math.max(58, Math.min(W - 58, state.targetX));
    state.basketX += (state.targetX - state.basketX) * Math.min(1, dt * 15);

    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawn(elapsed);
      var interval = Math.max(0.34, 0.72 - elapsed * 0.011);
      state.spawnTimer = interval * (0.8 + Math.random() * 0.4);
    }

    for (var i = state.items.length - 1; i >= 0; i--) {
      var it = state.items[i];
      it.t += dt;
      it.y += it.vy * dt;
      it.x += Math.sin(it.t * 2 + it.seed) * it.sway * dt;
      if (it.y + 20 >= BASKET_Y && it.y - 20 <= BASKET_Y + BASKET_H && Math.abs(it.x - state.basketX) <= BASKET_W / 2 + 4) {
        state.items.splice(i, 1);
        if (it.type.kind === 'bomb') {
          state.lives -= 1;
          state.combo = 0;
          state.flash = 0.45;
          addFloater(it.x, BASKET_Y - 26, '-1 ❤', '#c8452d');
          updateHud();
          if (state.lives <= 0) return endGame('好运值用完了');
        } else {
          state.combo += 1;
          state.caught += 1;
          if (state.combo > state.maxCombo) state.maxCombo = state.combo;
          var bonus = Math.min(state.combo - 1, 5) * 2;
          var gained = it.type.pts + bonus;
          state.score += gained;
          addFloater(it.x, BASKET_Y - 26, '+' + gained, it.type.id === 'star' ? '#a9740c' : '#1f5a44');
          updateHud();
        }
        continue;
      }
      if (it.y > H + 40) state.items.splice(i, 1);
    }

    for (var j = state.floaters.length - 1; j >= 0; j--) {
      var f = state.floaters[j];
      f.y -= 52 * dt;
      f.life -= dt;
      if (f.life <= 0) state.floaters.splice(j, 1);
    }
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    updateHud();
  }

  function endGame(title) {
    if (!state.running) return;
    state.running = false;
    var isNew = state.score > state.best;
    if (isNew) {
      state.best = state.score;
      saveBest();
    }
    document.getElementById('catchModalEmoji').textContent = isNew ? '🏆' : '🎁';
    document.getElementById('catchModalTitle').textContent = isNew ? '新纪录！' : title;
    document.getElementById('catchModalDesc').textContent =
      '本局得分 ' + state.score + ' 分 · 接住 ' + state.caught + ' 个 · 最高连击 ×' + Math.max(1, state.maxCombo) + ' 次' +
      (isNew ? '。刷新了本机最高分！' : '。本机最高分 ' + state.best + ' 分。');
    modal.classList.add('open');
  }

  function closeModal() {
    modal.classList.remove('open');
    overlay.classList.remove('hidden');
  }

  function draw() {
    // 背景
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#fdf5e2');
    g.addColorStop(0.62, '#f7ecd3');
    g.addColorStop(1, '#efe2c3');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 背景装饰
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#dcecb8';
    ctx.beginPath(); ctx.arc(90, 130, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8d8b7';
    ctx.beginPath(); ctx.arc(W - 70, 260, 90, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#1f5a44';
    for (var i = 0; i < 16; i++) {
      var px = 40 + ((i * 97) % (W - 80));
      var py = 60 + ((i * 61) % 440);
      ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 地面
    ctx.fillStyle = '#d6e7b7';
    ctx.beginPath();
    ctx.moveTo(0, H - 28);
    ctx.quadraticCurveTo(W * 0.3, H - 62, W * 0.58, H - 34);
    ctx.quadraticCurveTo(W * 0.82, H - 14, W, H - 40);
    ctx.lineTo(W, H); ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(31,90,68,.08)';
    ctx.fillRect(0, H - 16, W, 16);

    // 掉落物
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1b2a23';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    state.items.forEach(function (it) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(Math.sin(it.t * 2.4 + it.seed) * 0.14);
      ctx.font = '44px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.fillText(it.type.emoji, 0, 0);
      ctx.restore();
    });
    ctx.restore();

    // 托盘
    var bx = state.basketX;
    ctx.save();
    ctx.fillStyle = 'rgba(20, 62, 47, .16)';
    ctx.beginPath();
    ctx.ellipse(bx, BASKET_Y + BASKET_H + 8, 62, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    var bg = ctx.createLinearGradient(0, BASKET_Y, 0, BASKET_Y + BASKET_H);
    bg.addColorStop(0, '#2e7359');
    bg.addColorStop(1, '#143e2f');
    ctx.fillStyle = bg;
    rr(ctx, bx - BASKET_W / 2, BASKET_Y, BASKET_W, BASKET_H, 20);
    ctx.fill();
    ctx.fillStyle = '#c9e265';
    rr(ctx, bx - BASKET_W / 2 - 6, BASKET_Y - 6, BASKET_W + 12, 15, 7.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    rr(ctx, bx - BASKET_W / 2 + 10, BASKET_Y + 20, BASKET_W - 20, 6, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,253,248,.92)';
    ctx.font = '700 20px "Songti SC","STSong",serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('禾', bx, BASKET_Y + 26);
    ctx.restore();

    // 飘字
    state.floaters.forEach(function (f) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / f.max * 1.4));
      ctx.fillStyle = f.color;
      ctx.font = '800 21px "PingFang SC","Microsoft YaHei",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(255,253,248,.9)';
      ctx.shadowBlur = 6;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });

    // 炸弹闪烁
    if (state.flash > 0) {
      ctx.fillStyle = 'rgba(210, 87, 59, ' + (state.flash * 0.55) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  function loop(now) {
    requestAnimationFrame(loop);
    var dt = state.lastTs ? Math.min(0.05, (now - state.lastTs) / 1000) : 0;
    state.lastTs = now;
    if (state.running) update(dt);
    draw();
  }

  /* ---------- 事件 ---------- */
  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', startGame);
  document.getElementById('catchRestartBtn').addEventListener('click', startGame);
  document.getElementById('catchModalClose').addEventListener('click', closeModal);
  document.getElementById('catchCloseBtn').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === this) closeModal(); });

  function pointerToX(e) {
    var rect = canvas.getBoundingClientRect();
    return (e.clientX - rect.left) * (W / rect.width);
  }
  canvas.addEventListener('pointermove', function (e) {
    if (!state.running) return;
    state.targetX = Math.max(58, Math.min(W - 58, pointerToX(e)));
  });
  canvas.addEventListener('pointerdown', function (e) {
    if (!state.running) return;
    e.preventDefault();
    state.targetX = Math.max(58, Math.min(W - 58, pointerToX(e)));
  });

  document.querySelectorAll('[data-cmove]').forEach(function (btn) {
    var dir = btn.getAttribute('data-cmove');
    var on = function (e) { e.preventDefault(); state.keys[dir] = true; };
    var off = function () { state.keys[dir] = false; };
    btn.addEventListener('pointerdown', on);
    btn.addEventListener('pointerup', off);
    btn.addEventListener('pointerleave', off);
    btn.addEventListener('pointercancel', off);
  });

  document.addEventListener('keydown', function (e) {
    if (modal.classList.contains('open')) return;
    var k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); state.keys.left = true; }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); state.keys.right = true; }
  });
  document.addEventListener('keyup', function (e) {
    var k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') state.keys.left = false;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') state.keys.right = false;
  });
  window.addEventListener('blur', function () { state.keys.left = false; state.keys.right = false; });

  updateHud();
  draw();
  requestAnimationFrame(loop);
})();
