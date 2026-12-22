/* 青禾互动 · 品牌翻翻乐 Demo */
(function () {
  'use strict';

  var board = document.getElementById('memBoard');
  if (!board) return;

  var ITEMS = [
    { emoji: '🧋', name: '招牌果茶' },
    { emoji: '🍓', name: '草莓' },
    { emoji: '🥭', name: '芒果' },
    { emoji: '🍑', name: '蜜桃' },
    { emoji: '🍋', name: '柠檬' },
    { emoji: '🥥', name: '椰椰' },
    { emoji: '🍰', name: '小蛋糕' },
    { emoji: '🍮', name: '布丁' }
  ];
  var PAIRS = ITEMS.length;
  var BEST_KEY = 'qh_memory_best_v1';

  var pairsEl = document.getElementById('memPairs');
  var movesEl = document.getElementById('memMoves');
  var timeEl = document.getElementById('memTime');
  var bestEl = document.getElementById('memBest');
  var overlay = document.getElementById('memOverlay');
  var startBtn = document.getElementById('memStart');
  var restartBtn = document.getElementById('memRestart');
  var peekBtn = document.getElementById('memPeek');
  var modal = document.getElementById('memModal');

  var state = {
    deck: [],
    flipped: [],
    lock: true,
    moves: 0,
    pairs: 0,
    started: false,
    finished: false,
    peeking: false,
    peekUsed: false,
    startTime: 0,
    timerId: null,
    flipTimer: null,
    peekTimer: null,
    best: loadBest()
  };

  function loadBest() {
    try {
      var raw = JSON.parse(localStorage.getItem(BEST_KEY) || 'null');
      if (raw && typeof raw.moves === 'number') return raw;
    } catch (e) {}
    return null;
  }
  function saveBest() {
    try { localStorage.setItem(BEST_KEY, JSON.stringify(state.best)); } catch (e) {}
  }
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }
  function elapsedSec() {
    return state.startTime ? (Date.now() - state.startTime) / 1000 : 0;
  }

  function updateHud() {
    pairsEl.textContent = state.pairs + ' / ' + PAIRS;
    movesEl.textContent = state.moves;
    timeEl.textContent = fmtTime(elapsedSec());
    bestEl.textContent = state.best ? state.best.moves + ' 步' : '—';
  }

  function clearTimers() {
    clearInterval(state.timerId);
    clearTimeout(state.flipTimer);
    clearTimeout(state.peekTimer);
    state.timerId = null;
    state.flipTimer = null;
    state.peekTimer = null;
  }

  function buildDeck() {
    var cards = [];
    for (var i = 0; i < PAIRS; i++) {
      cards.push({ pair: i, item: ITEMS[i] });
      cards.push({ pair: i, item: ITEMS[i] });
    }
    return shuffle(cards);
  }

  function renderBoard() {
    board.classList.remove('peek');
    board.innerHTML = state.deck.map(function (c, i) {
      var it = c.item;
      return '<button type="button" class="mem-card" data-idx="' + i + '" data-pair="' + c.pair + '" aria-label="第 ' + (i + 1) + ' 张卡片">' +
        '<span class="mem-inner">' +
          '<span class="mem-face mem-back"><span class="mem-logo">禾</span><span class="mem-back-text">青禾茶铺</span></span>' +
          '<span class="mem-face mem-front"><span class="mf-emoji">' + it.emoji + '</span><span class="mf-name">' + it.name + '</span></span>' +
        '</span>' +
      '</button>';
    }).join('');
  }

  function startGame() {
    clearTimers();
    state.deck = buildDeck();
    state.flipped = [];
    state.lock = false;
    state.moves = 0;
    state.pairs = 0;
    state.started = false;
    state.finished = false;
    state.peeking = false;
    state.peekUsed = false;
    state.startTime = 0;
    overlay.classList.add('hidden');
    modal.classList.remove('open');
    peekBtn.disabled = false;
    peekBtn.textContent = '偷看全部 (1)';
    startBtn.textContent = '再来一局 →';
    renderBoard();
    updateHud();
  }

  function startTimer() {
    if (state.timerId) return;
    state.started = true;
    state.startTime = Date.now();
    state.timerId = setInterval(function () {
      timeEl.textContent = fmtTime(elapsedSec());
    }, 250);
  }

  function onCardClick(idx) {
    if (state.lock || state.peeking || state.finished) return;
    if (state.flipped.indexOf(idx) !== -1) return;
    var card = board.querySelector('.mem-card[data-idx="' + idx + '"]');
    if (!card || card.classList.contains('matched')) return;
    startTimer();
    card.classList.add('flipped');
    if (state.flipped.length === 0) {
      state.flipped = [idx];
      return;
    }
    state.flipped.push(idx);
    state.moves += 1;
    updateHud();
    var first = state.deck[state.flipped[0]];
    var second = state.deck[idx];
    if (first.pair === second.pair) {
      var a = board.querySelector('.mem-card[data-idx="' + state.flipped[0] + '"]');
      var b = card;
      state.flipped = [];
      state.lock = true;
      setTimeout(function () {
        a.classList.add('matched');
        b.classList.add('matched');
        state.pairs += 1;
        updateHud();
        if (state.pairs === PAIRS) {
          finishGame();
        } else {
          state.lock = false;
        }
      }, 220);
    } else {
      state.lock = true;
      var pairToFlip = state.flipped.slice();
      state.flipped = [];
      state.flipTimer = setTimeout(function () {
        pairToFlip.forEach(function (i) {
          var c = board.querySelector('.mem-card[data-idx="' + i + '"]');
          if (c) c.classList.remove('flipped');
        });
        state.lock = false;
      }, 820);
    }
  }

  function usePeek() {
    if (state.peekUsed || state.peeking || state.finished || state.lock) return;
    state.peeking = true;
    board.classList.add('peek');
    peekBtn.disabled = true;
    peekBtn.textContent = '偷看中…';
    state.peekTimer = setTimeout(function () {
      board.classList.remove('peek');
      state.peeking = false;
      state.peekUsed = true;
      peekBtn.textContent = '偷看全部 (0)';
      peekBtn.disabled = true;
    }, 1600);
  }

  function finishGame() {
    clearInterval(state.timerId);
    state.timerId = null;
    state.finished = true;
    state.lock = true;
    var time = Math.floor(elapsedSec());
    var stars = state.moves <= 12 ? 3 : state.moves <= 16 ? 2 : 1;
    var isNew = !state.best || state.moves < state.best.moves || (state.moves === state.best.moves && time < state.best.time);
    if (isNew) {
      state.best = { moves: state.moves, time: time };
      saveBest();
    }
    updateHud();
    document.getElementById('memModalEmoji').textContent = stars === 3 ? '🏆' : '🎉';
    document.getElementById('memModalTitle').textContent = isNew ? '新纪录！全部配对成功' : '全部配对成功！';
    document.getElementById('memModalDesc').textContent =
      '评级 ' + '⭐'.repeat(stars) + ' · 步数 ' + state.moves + ' · 用时 ' + fmtTime(time) +
      (isNew ? '。刷新了本机最佳步数！' : '。本机最佳 ' + state.best.moves + ' 步 / ' + fmtTime(state.best.time) + '。');
    modal.classList.add('open');
  }

  function closeModal() {
    modal.classList.remove('open');
  }

  board.addEventListener('click', function (e) {
    var card = e.target.closest('.mem-card');
    if (!card) return;
    onCardClick(parseInt(card.getAttribute('data-idx'), 10));
  });

  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', startGame);
  document.getElementById('memRestartBtn').addEventListener('click', startGame);
  document.getElementById('memModalClose').addEventListener('click', closeModal);
  document.getElementById('memCloseBtn').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === this) closeModal(); });
  peekBtn.addEventListener('click', usePeek);

  // 首屏先铺好背面卡片，保证开始遮罩有正确高度（避免遮罩塌陷到 HUD 上）
  state.deck = buildDeck();
  state.lock = true;
  renderBoard();
  updateHud();
})();
