/* 青禾互动 · 果茶贪吃蛇 Demo */
(function () {
  'use strict';

  var canvas = document.getElementById('snakeCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var GRID = 18;
  var CELL = canvas.width / GRID;
  var BEST_KEY = 'qh_snake_best_v1';
  var scoreEl = document.getElementById('snakeScore');
  var lenEl = document.getElementById('snakeLen');
  var bestEl = document.getElementById('snakeBest');
  var speedEl = document.getElementById('snakeSpeed');
  var overlay = document.getElementById('snakeOverlay');
  var startBtn = document.getElementById('snakeStart');
  var pauseBtn = document.getElementById('snakePause');
  var restartBtn = document.getElementById('snakeRestart');
  var modal = document.getElementById('snakeModal');
  var wrap = document.getElementById('snakeWrap');

  var OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };
  var state = {
    snake: [],
    dir: 'right',
    queue: [],
    food: null,
    foodCount: 0,
    score: 0,
    best: loadBest(),
    stepMs: 180,
    running: false,
    paused: false,
    acc: 0,
    lastTs: 0,
    flash: 0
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

  function roundRect(c, x, y, w, h, r) {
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
    lenEl.textContent = state.snake.length;
    bestEl.textContent = Math.max(state.best, state.score);
    speedEl.textContent = (180 / state.stepMs).toFixed(1) + '×';
  }

  function resetGame() {
    var mid = Math.floor(GRID / 2);
    state.snake = [{ x: mid, y: mid }, { x: mid - 1, y: mid }, { x: mid - 2, y: mid }];
    state.dir = 'right';
    state.queue = [];
    state.foodCount = 0;
    state.score = 0;
    state.stepMs = 180;
    state.acc = 0;
    state.lastTs = 0;
    state.running = true;
    state.paused = false;
    state.flash = 0;
    placeFood();
    updateHud();
  }

  function placeFood() {
    var occupied = {};
    state.snake.forEach(function (s) { occupied[s.x + ',' + s.y] = true; });
    var empty = [];
    for (var y = 0; y < GRID; y++) {
      for (var x = 0; x < GRID; x++) {
        if (!occupied[x + ',' + y]) empty.push({ x: x, y: y });
      }
    }
    if (!empty.length) { state.food = null; return; }
    var pos = empty[Math.floor(Math.random() * empty.length)];
    state.food = { x: pos.x, y: pos.y, gold: state.foodCount > 0 && Math.random() < 0.16 };
    state.foodCount += 1;
  }

  function startGame() {
    modal.classList.remove('open');
    overlay.classList.add('hidden');
    pauseBtn.disabled = false;
    pauseBtn.textContent = '暂停';
    startBtn.textContent = '再来一局 →';
    resetGame();
  }

  function setDir(dir) {
    if (!state.running || state.paused) return;
    var ref = state.queue.length ? state.queue[state.queue.length - 1] : state.dir;
    if (dir === ref || OPPOSITE[dir] === ref) return;
    if (state.queue.length < 2) state.queue.push(dir);
  }

  function togglePause() {
    if (!state.running) return;
    state.paused = !state.paused;
    state.lastTs = 0;
    pauseBtn.textContent = state.paused ? '继续' : '暂停';
    wrap.classList.toggle('paused', state.paused);
  }

  function step() {
    if (state.queue.length) state.dir = state.queue.shift();
    var head = state.snake[0];
    var nx = head.x + (state.dir === 'left' ? -1 : state.dir === 'right' ? 1 : 0);
    var ny = head.y + (state.dir === 'up' ? -1 : state.dir === 'down' ? 1 : 0);
    if (nx < 0 || ny < 0 || nx >= GRID || ny >= GRID) return gameOver();
    var willEat = state.food && nx === state.food.x && ny === state.food.y;
    var body = willEat ? state.snake : state.snake.slice(0, -1);
    for (var i = 0; i < body.length; i++) {
      if (body[i].x === nx && body[i].y === ny) return gameOver();
    }
    state.snake.unshift({ x: nx, y: ny });
    if (willEat) {
      state.score += state.food.gold ? 30 : 10;
      state.flash = 1;
      state.stepMs = Math.max(85, state.stepMs - 4);
      placeFood();
      updateHud();
    } else {
      state.snake.pop();
    }
  }

  function gameOver() {
    state.running = false;
    pauseBtn.disabled = true;
    var isNew = state.score > state.best;
    if (isNew) {
      state.best = state.score;
      saveBest();
    }
    bestEl.textContent = state.best;
    document.getElementById('snakeModalEmoji').textContent = isNew ? '🏆' : '🐍';
    document.getElementById('snakeModalTitle').textContent = isNew ? '新纪录！' : '游戏结束';
    document.getElementById('snakeModalDesc').textContent =
      '本局得分 ' + state.score + ' 分，长度 ' + state.snake.length + ' 节，最高速度 ' + (180 / state.stepMs).toFixed(1) + '×。' +
      (isNew ? '刷新了本机最高分！' : '本机最高分 ' + state.best + ' 分。');
    modal.classList.add('open');
  }

  function closeModal() {
    modal.classList.remove('open');
    overlay.classList.remove('hidden');
  }

  function draw() {
    var W = canvas.width, H = canvas.height;
    // 棋盘
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#e9f0d8';
    ctx.fillRect(0, 0, W, H);
    for (var y = 0; y < GRID; y++) {
      for (var x = 0; x < GRID; x++) {
        if ((x + y) % 2 === 0) {
          ctx.fillStyle = 'rgba(255, 253, 248, 0.38)';
          ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
    }
    // 食物
    if (state.food) {
      var fx = state.food.x * CELL + CELL / 2;
      var fy = state.food.y * CELL + CELL / 2;
      ctx.save();
      ctx.globalAlpha = 1;
      if (state.food.gold) {
        ctx.fillStyle = '#f0b93b';
        ctx.beginPath(); ctx.arc(fx, fy, CELL * 0.38, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff7d6';
        ctx.beginPath(); ctx.arc(fx - 3.5, fy - 4, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8a5a0b';
        ctx.font = '700 16px "PingFang SC","Microsoft YaHei",sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', fx, fy + 1.5);
      } else {
        // 红色小果子
        ctx.fillStyle = '#e2553d';
        ctx.beginPath(); ctx.arc(fx, fy + 2, CELL * 0.33, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.beginPath(); ctx.arc(fx - 4, fy - 3, 3.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3f7f4b';
        ctx.beginPath(); ctx.ellipse(fx + 5, fy - 7.5, 6.5, 3.5, -0.6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#6a4a2a';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(fx + 0.5, fy - 7.5); ctx.lineTo(fx + 2.5, fy - 13); ctx.stroke();
      }
      ctx.restore();
    }
    // 蛇身
    for (var i = state.snake.length - 1; i >= 0; i--) {
      var s = state.snake[i];
      var px = s.x * CELL + 2.2, py = s.y * CELL + 2.2;
      var size = CELL - 4.4;
      if (i === 0) {
        ctx.fillStyle = '#143e2f';
        roundRect(ctx, px - 1, py - 1, size + 2, size + 2, 10);
        ctx.fill();
        // 眼睛
        ctx.fillStyle = '#fffdf8';
        var cx = s.x * CELL + CELL / 2, cy = s.y * CELL + CELL / 2;
        var eyes;
        if (state.dir === 'right') eyes = [[cx + 4, cy - 5], [cx + 4, cy + 5]];
        else if (state.dir === 'left') eyes = [[cx - 4, cy - 5], [cx - 4, cy + 5]];
        else if (state.dir === 'up') eyes = [[cx - 5, cy - 4], [cx + 5, cy - 4]];
        else eyes = [[cx - 5, cy + 4], [cx + 5, cy + 4]];
        eyes.forEach(function (p) {
          ctx.beginPath();
          ctx.arc(p[0], p[1], 2.5, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        var shade = i % 2 === 0 ? '#3f8663' : '#2f7354';
        ctx.fillStyle = shade;
        roundRect(ctx, px, py, size, size, 9);
        ctx.fill();
        // 高光
        ctx.fillStyle = 'rgba(255,255,255,.16)';
        roundRect(ctx, px + 3, py + 3, size - 6, 5, 2.5);
        ctx.fill();
      }
    }
    // 外框
    ctx.strokeStyle = 'rgba(20, 62, 47, .28)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);
    // 暂停提示
    if (state.running && state.paused) {
      ctx.fillStyle = 'rgba(20, 62, 47, .45)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fffdf8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 40px "Songti SC","STSong",serif';
      ctx.fillText('已暂停', W / 2, H / 2 - 16);
      ctx.font = '500 18px "PingFang SC",sans-serif';
      ctx.fillText('按空格或点「继续」恢复游戏', W / 2, H / 2 + 32);
    }
    if (state.flash > 0) state.flash = Math.max(0, state.flash - 0.08);
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (!state.running || state.paused) {
      state.lastTs = 0;
      draw();
      return;
    }
    var dt = state.lastTs ? Math.min(240, now - state.lastTs) : 0;
    state.lastTs = now;
    state.acc += dt;
    var guard = 0;
    while (state.acc >= state.stepMs && state.running && guard < 4) {
      state.acc -= state.stepMs;
      step();
      guard++;
    }
    draw();
  }

  /* ---------- 事件 ---------- */
  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', startGame);
  pauseBtn.addEventListener('click', togglePause);
  document.getElementById('snakeRestartBtn').addEventListener('click', startGame);
  document.getElementById('snakeModalClose').addEventListener('click', closeModal);
  document.getElementById('snakeCloseBtn').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === this) closeModal(); });

  document.querySelectorAll('[data-sdir]').forEach(function (btn) {
    btn.addEventListener('click', function () { setDir(btn.getAttribute('data-sdir')); });
  });

  document.addEventListener('keydown', function (e) {
    if (modal.classList.contains('open')) return;
    if (!state.running) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    var k = e.key;
    var map = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
      w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right'
    };
    if (map[k]) {
      e.preventDefault();
      setDir(map[k]);
    } else if (k === ' ' || k === 'Spacebar' || e.code === 'Space') {
      e.preventDefault();
      togglePause();
    }
  });

  var touchStart = null;
  canvas.addEventListener('touchstart', function (e) {
    if (!e.changedTouches || !e.changedTouches.length) return;
    var t = e.changedTouches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  canvas.addEventListener('touchend', function (e) {
    if (!touchStart || !e.changedTouches || !e.changedTouches.length) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchStart.x, dy = t.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 'right' : 'left');
    else setDir(dy > 0 ? 'down' : 'up');
  }, { passive: true });

  updateHud();
  draw();
  requestAnimationFrame(loop);
})();
