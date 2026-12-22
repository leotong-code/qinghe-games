/* 青禾互动 · 欢乐打地鼠 Demo */
(function () {
  'use strict';

  var HOLES = 9;
  var DURATION = 30;
  var BEST_KEY = 'qh_whack_best_v1';
  var board = document.getElementById('whackBoard');
  if (!board) return;

  var scoreEl = document.getElementById('whackScore');
  var comboEl = document.getElementById('whackCombo');
  var timeEl = document.getElementById('whackTime');
  var bestEl = document.getElementById('whackBest');
  var overlay = document.getElementById('whackOverlay');
  var startBtn = document.getElementById('whackStart');
  var modal = document.getElementById('whackModal');

  var holes = [];
  var active = new Array(HOLES).fill(null);
  var state = { running: false, score: 0, combo: 0, maxCombo: 0, hits: 0, endAt: 0, best: loadBest() };
  var tickTimer = null;
  var spawnTimer = null;

  function loadBest() {
    try {
      var n = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
      return isNaN(n) ? 0 : n;
    } catch (e) { return 0; }
  }
  function saveBest() {
    try { localStorage.setItem(BEST_KEY, String(state.best)); } catch (e) {}
  }

  function buildBoard() {
    board.innerHTML = '';
    for (var i = 0; i < HOLES; i++) {
      var hole = document.createElement('button');
      hole.type = 'button';
      hole.className = 'whack-hole';
      hole.setAttribute('aria-label', '地洞 ' + (i + 1));
      hole.innerHTML = '<span class="hole-rim"></span><span class="whack-mole" aria-hidden="true"></span>';
      (function (idx) {
        hole.addEventListener('click', function () { strike(idx); });
      })(i);
      board.appendChild(hole);
      holes.push(hole);
    }
  }

  function updateHud() {
    scoreEl.textContent = state.score;
    comboEl.textContent = '×' + Math.max(1, state.combo);
    comboEl.classList.toggle('hot', state.combo >= 3);
    bestEl.textContent = state.best;
  }

  function clearAllTimers() {
    clearInterval(tickTimer);
    clearTimeout(spawnTimer);
    active.forEach(function (a) { if (a && a.hideTimer) clearTimeout(a.hideTimer); });
    active = new Array(HOLES).fill(null);
    holes.forEach(function (h) {
      h.classList.remove('up', 'normal', 'gold', 'bomb', 'hit', 'bombed');
      h.querySelector('.whack-mole').textContent = '';
    });
  }

  function startGame() {
    clearAllTimers();
    state.running = true;
    state.score = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.hits = 0;
    state.endAt = Date.now() + DURATION * 1000;
    overlay.classList.add('hidden');
    modal.classList.remove('open');
    timeEl.classList.remove('urgent');
    timeEl.textContent = DURATION + 's';
    updateHud();
    tickTimer = setInterval(tick, 100);
    spawnTimer = setTimeout(function () { scheduleSpawn(); }, 320);
  }

  function tick() {
    if (!state.running) return;
    var left = Math.max(0, (state.endAt - Date.now()) / 1000);
    timeEl.textContent = Math.ceil(left) + 's';
    timeEl.classList.toggle('urgent', left <= 5);
    if (left <= 0) endGame();
  }

  function scheduleSpawn() {
    if (!state.running) return;
    var elapsed = DURATION - Math.max(0, (state.endAt - Date.now()) / 1000);
    var interval = Math.max(300, 700 - elapsed * 13);
    spawnTimer = setTimeout(function () {
      if (!state.running) return;
      spawnOne(elapsed);
      scheduleSpawn();
    }, interval * (0.72 + Math.random() * 0.56));
  }

  function spawnOne(elapsed) {
    var free = [];
    for (var i = 0; i < HOLES; i++) if (!active[i]) free.push(i);
    if (!free.length) return;
    var idx = free[Math.floor(Math.random() * free.length)];
    var r = Math.random();
    var type = 'normal';
    var emoji = '🐹';
    if (elapsed > 4 && r < 0.065) { type = 'bomb'; emoji = '💣'; }
    else if (r < 0.18) { type = 'gold'; emoji = '✨'; }
    var hole = holes[idx];
    var mole = hole.querySelector('.whack-mole');
    mole.textContent = type === 'gold' ? '🐹✨' : emoji;
    hole.classList.add('up', type);
    var stay = Math.max(560, 1080 - elapsed * 15) + Math.random() * 130;
    var rec = {
      type: type,
      hideTimer: setTimeout(function () {
        if (active[idx] === rec) retreat(idx);
      }, stay)
    };
    active[idx] = rec;
  }

  function retreat(idx) {
    var hole = holes[idx];
    active[idx] = null;
    hole.classList.remove('up', 'normal', 'gold', 'bomb');
    setTimeout(function () {
      if (!active[idx]) hole.querySelector('.whack-mole').textContent = '';
    }, 160);
  }

  function popup(idx, text, cls) {
    var el = document.createElement('span');
    el.className = 'whack-pop' + (cls ? ' ' + cls : '');
    el.textContent = text;
    holes[idx].appendChild(el);
    setTimeout(function () { el.remove(); }, 680);
  }

  function strike(idx) {
    if (!state.running) return;
    var hole = holes[idx];
    var rec = active[idx];
    if (!rec) {
      state.combo = 0;
      updateHud();
      hole.classList.add('whack-empty');
      setTimeout(function () { hole.classList.remove('whack-empty'); }, 140);
      return;
    }
    clearTimeout(rec.hideTimer);
    active[idx] = null;
    hole.classList.remove('up', 'normal', 'gold', 'bomb');
    hole.classList.add('hit');
    setTimeout(function () { hole.classList.remove('hit'); hole.querySelector('.whack-mole').textContent = ''; }, 170);

    if (rec.type === 'bomb') {
      state.score = Math.max(0, state.score - 15);
      state.combo = 0;
      hole.classList.add('bombed');
      setTimeout(function () { hole.classList.remove('bombed'); }, 300);
      popup(idx, '-15', 'bad');
    } else {
      state.combo += 1;
      state.hits += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;
      var base = rec.type === 'gold' ? 30 : 10;
      var bonus = Math.min(state.combo - 1, 5) * 2;
      var gained = base + bonus;
      state.score += gained;
      popup(idx, '+' + gained, rec.type === 'gold' ? 'gold' : '');
    }
    updateHud();
  }

  function endGame() {
    if (!state.running) return;
    state.running = false;
    clearAllTimers();
    timeEl.textContent = '0s';
    var isNew = state.score > state.best;
    if (isNew) {
      state.best = state.score;
      saveBest();
    }
    bestEl.textContent = state.best;
    document.getElementById('whackModalEmoji').textContent = state.score >= 120 ? '🏆' : '🐹';
    document.getElementById('whackModalTitle').textContent = isNew ? '新纪录！' : '时间到！';
    document.getElementById('whackModalDesc').textContent =
      '本局得分 ' + state.score + ' 分 · 最高连击 ×' + Math.max(1, state.maxCombo) + ' · 命中 ' + state.hits + ' 次' +
      (isNew ? '。刷新了本机最高分！' : '。本机最高分 ' + state.best + ' 分。');
    modal.classList.add('open');
    startBtn.textContent = '再来一局 →';
  }

  function closeModal() {
    modal.classList.remove('open');
    overlay.classList.remove('hidden');
  }

  startBtn.addEventListener('click', startGame);
  document.getElementById('whackRestartBtn').addEventListener('click', startGame);
  document.getElementById('whackCloseBtn').addEventListener('click', closeModal);
  document.getElementById('whackModalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === this) closeModal(); });

  document.addEventListener('keydown', function (e) {
    if (!state.running) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    var key = e.key;
    var n = -1;
    if (/^[1-9]$/.test(key)) n = parseInt(key, 10) - 1;
    else if (/^Numpad[1-9]$/.test(e.code)) n = parseInt(e.code.slice(6), 10) - 1;
    if (n < 0) return;
    e.preventDefault();
    strike(n);
  });

  buildBoard();
  updateHud();
})();
