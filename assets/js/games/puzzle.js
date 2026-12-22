/* 青禾互动 · 品牌拼图挑战 Demo */
(function () {
  'use strict';

  var boardEl = document.getElementById('puzzleBoard');
  if (!boardEl) return;
  var IMG_URL = '../assets/img/puzzle-tea.png';
  var BEST_KEY = 'qh_puzzle_best_v1';

  var movesEl = document.getElementById('puzzleMoves');
  var timeEl = document.getElementById('puzzleTime');
  var levelEl = document.getElementById('puzzleLevel');
  var bestEl = document.getElementById('puzzleBest');
  var winEl = document.getElementById('puzzleWin');
  var winDescEl = document.getElementById('puzzleWinDesc');
  var peekModal = document.getElementById('puzzlePeekModal');

  var state = {
    size: 3,
    board: [],
    blank: 0,
    moves: 0,
    started: false,
    solved: false,
    startTime: 0,
    timerId: null,
    best: loadBest()
  };

  function loadBest() {
    try {
      var raw = JSON.parse(localStorage.getItem(BEST_KEY) || '{}');
      if (raw && typeof raw === 'object') return raw;
    } catch (e) {}
    return {};
  }
  function saveBest() {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(state.best)); } catch (e) {}
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }
  function elapsed() {
    return state.startTime ? (Date.now() - state.startTime) / 1000 : 0;
  }
  function stopTimer() {
    clearInterval(state.timerId);
    state.timerId = null;
  }
  function startTimer() {
    if (state.timerId) return;
    state.started = true;
    state.startTime = Date.now();
    state.timerId = setInterval(function () {
      timeEl.textContent = fmtTime(elapsed());
    }, 250);
  }
  function neighbors(idx, size) {
    var r = Math.floor(idx / size), c = idx % size;
    var out = [];
    if (r > 0) out.push(idx - size);
    if (r < size - 1) out.push(idx + size);
    if (c > 0) out.push(idx - 1);
    if (c < size - 1) out.push(idx + 1);
    return out;
  }
  function isSolved() {
    var n = state.size * state.size;
    for (var i = 0; i < n - 1; i++) if (state.board[i] !== i + 1) return false;
    return state.board[n - 1] === 0;
  }
  function bestFor(size) {
    return state.best[String(size)] || null;
  }
  function updateHud() {
    movesEl.textContent = state.moves;
    timeEl.textContent = fmtTime(elapsed());
    levelEl.textContent = state.size + '×' + state.size;
    var b = bestFor(state.size);
    bestEl.textContent = b ? b.moves + ' 步' : '—';
  }

  function shuffle() {
    stopTimer();
    var size = state.size;
    var n = size * size;
    var board = [];
    for (var i = 1; i < n; i++) board.push(i);
    board.push(0);
    var blank = n - 1;
    var last = -1;
    var steps = size === 3 ? 70 : 130;
    for (var s = 0; s < steps; s++) {
      var nbs = neighbors(blank, size).filter(function (x) { return x !== last; });
      if (!nbs.length) nbs = neighbors(blank, size);
      var pick = nbs[Math.floor(Math.random() * nbs.length)];
      var tmp = board[blank]; board[blank] = board[pick]; board[pick] = tmp;
      last = blank;
      blank = pick;
    }
    state.board = board;
    state.blank = blank;
    // 极端情况下若恰好还原，再打乱一步
    if (isSolved()) {
      var nb = neighbors(blank, size);
      var p2 = nb[Math.floor(Math.random() * nb.length)];
      var t2 = board[blank]; board[blank] = board[p2]; board[p2] = t2;
      state.blank = p2;
    }
    state.moves = 0;
    state.started = false;
    state.solved = false;
    state.startTime = 0;
    winEl.hidden = true;
    timeEl.textContent = '00:00';
    render();
    updateHud();
  }

  function render() {
    var size = state.size;
    boardEl.style.gridTemplateColumns = 'repeat(' + size + ', 1fr)';
    boardEl.style.gridTemplateRows = 'repeat(' + size + ', 1fr)';
    var html = '';
    for (var pos = 0; pos < state.board.length; pos++) {
      var v = state.board[pos];
      if (v === 0) {
        html += '<div class="puzzle-blank" aria-hidden="true"></div>';
        continue;
      }
      var origRow = Math.floor((v - 1) / size);
      var origCol = (v - 1) % size;
      var posX = (origCol / (size - 1) * 100).toFixed(4) + '%';
      var posY = (origRow / (size - 1) * 100).toFixed(4) + '%';
      html += '<button type="button" class="puzzle-tile" data-pos="' + pos + '" data-num="' + v + '" aria-label="拼图块 ' + v + '"' +
        ' style="background-image:url(\'' + IMG_URL + '\');background-size:' + (size * 100) + '% ' + (size * 100) + '%;background-position:' + posX + ' ' + posY + ';"></button>';
    }
    boardEl.innerHTML = html;
  }

  function adjacent(a, b) {
    var size = state.size;
    if (a === b) return false;
    var ar = Math.floor(a / size), ac = a % size;
    var br = Math.floor(b / size), bc = b % size;
    return Math.abs(ar - br) + Math.abs(ac - bc) === 1;
  }

  function moveTile(pos) {
    if (state.solved) return false;
    if (!adjacent(pos, state.blank)) {
      var wrong = boardEl.querySelector('.puzzle-tile[data-pos="' + pos + '"]');
      if (wrong) {
        wrong.classList.remove('nope');
        void wrong.offsetWidth;
        wrong.classList.add('nope');
      }
      return false;
    }
    var b = state.blank;
    var tmp = state.board[pos];
    state.board[pos] = state.board[b];
    state.board[b] = tmp;
    state.blank = pos;
    state.moves += 1;
    startTimer();
    render();
    updateHud();
    if (isSolved()) winGame();
    return true;
  }

  function winGame() {
    stopTimer();
    state.solved = true;
    var time = Math.floor(elapsed());
    var key = String(state.size);
    var prev = bestFor(state.size);
    var isNew = !prev || state.moves < prev.moves || (state.moves === prev.moves && time < prev.time);
    if (isNew) {
      state.best[key] = { moves: state.moves, time: time };
      saveBest();
    }
    updateHud();
    winDescEl.textContent = '步数 ' + state.moves + ' · 用时 ' + fmtTime(time) +
      (isNew ? ' · 新纪录！' : ' · 本机最佳 ' + prev.moves + ' 步 / ' + fmtTime(prev.time));
    winEl.hidden = false;
  }

  boardEl.addEventListener('click', function (e) {
    var tile = e.target.closest('.puzzle-tile');
    if (!tile) return;
    moveTile(parseInt(tile.getAttribute('data-pos'), 10));
  });

  document.addEventListener('keydown', function (e) {
    if (peekModal.classList.contains('open')) {
      if (e.key === 'Escape') closePeek();
      return;
    }
    if (state.solved) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    var size = state.size;
    var b = state.blank;
    var r = Math.floor(b / size), c = b % size;
    var target = -1;
    if (e.key === 'ArrowLeft' && c > 0) target = b - 1;
    else if (e.key === 'ArrowRight' && c < size - 1) target = b + 1;
    else if (e.key === 'ArrowUp' && r > 0) target = b - size;
    else if (e.key === 'ArrowDown' && r < size - 1) target = b + size;
    if (target >= 0) {
      e.preventDefault();
      moveTile(target);
    }
  });

  document.querySelectorAll('[data-size]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var size = parseInt(btn.getAttribute('data-size'), 10);
      if (size === state.size) return;
      state.size = size;
      document.querySelectorAll('[data-size]').forEach(function (x) {
        x.classList.toggle('active', x === btn);
      });
      shuffle();
      window.QH && window.QH.toast('已切换到 ' + size + '×' + size + ' 难度');
    });
  });

  function openPeek() { peekModal.classList.add('open'); }
  function closePeek() { peekModal.classList.remove('open'); }

  document.getElementById('puzzleShuffle').addEventListener('click', function () {
    shuffle();
    window.QH && window.QH.toast('已重新打乱，步数与计时清零');
  });
  document.getElementById('puzzleAgain').addEventListener('click', shuffle);
  document.getElementById('puzzlePeek').addEventListener('click', openPeek);
  document.getElementById('puzzlePeekClose').addEventListener('click', closePeek);
  document.getElementById('puzzlePeekOk').addEventListener('click', closePeek);
  peekModal.addEventListener('click', function (e) { if (e.target === this) closePeek(); });

  shuffle();
})();
