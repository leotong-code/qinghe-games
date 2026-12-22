/* 青禾互动 · 果茶合成 Demo */
(function () {
  'use strict';

  var ML = window.MergeLogic;
  var boardEl = document.getElementById('mergeBoard');
  if (!ML || !boardEl) return;

  var scoreEl = document.getElementById('scoreVal');
  var bestEl = document.getElementById('bestVal');
  var scorePop = document.getElementById('scorePop');
  var undoBtn = document.getElementById('undoBtn');
  var hintBtn = document.getElementById('hintBtn');
  var restartBtn = document.getElementById('restartBtn');
  var nextEmoji = document.getElementById('nextEmoji');
  var evolutionEl = document.getElementById('evolution');
  var mergeModal = document.getElementById('mergeModal');
  var adModal = document.getElementById('adModal');
  var tutorialModal = document.getElementById('tutorialModal');
  var adCountEl = document.getElementById('adCount');
  var adClaimBtn = document.getElementById('adClaimBtn');
  var BEST_KEY = 'qh_merge_best_v1';
  var TUTORIAL_KEY = 'qh_merge_tutorial_seen_v1';

  var state = {
    board: ML.newGame(),
    score: 0,
    best: loadBest(),
    prev: null,
    over: false,
    won: false,
    adBusy: false,
    next: ML.randomLevel(),
    hints: 3,
    lastDir: ''
  };
  var adTimer = null;
  var adRemain = 3;
  var popTimer = null;
  var hintTimer = null;

  function loadBest() {
    var n = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
    return isNaN(n) ? 0 : n;
  }
  function saveBest() {
    try { localStorage.setItem(BEST_KEY, String(state.best)); } catch (e) {}
  }

  function buildEvolution() {
    var html = '';
    for (var lv = 1; lv <= ML.MAX_LEVEL; lv++) {
      var def = ML.TILES[lv];
      html += '<div class="evo-item" data-lv="' + lv + '"><span class="evo-emoji">' + def.emoji + '</span><small>' + def.name + '</small></div>';
    }
    evolutionEl.innerHTML = html;
  }

  function updateEvolution() {
    var maxLv = Math.max(1, ML.maxLevel(state.board));
    evolutionEl.querySelectorAll('.evo-item').forEach(function (el) {
      var lv = parseInt(el.getAttribute('data-lv'), 10);
      el.classList.toggle('reached', lv <= maxLv);
      el.classList.toggle('current', lv === maxLv);
    });
  }

  function render(anim) {
    anim = anim || {};
    var merges = anim.merges || [];
    boardEl.innerHTML = '';
    for (var i = 0; i < 16; i++) {
      var cell = document.createElement('div');
      cell.className = 'merge-cell';
      var lv = state.board[i];
      if (lv > 0) {
        var tile = document.createElement('div');
        tile.className = 'tile lv' + Math.min(lv, ML.MAX_LEVEL);
        if (i === anim.spawn) tile.classList.add('spawn');
        else if (merges.indexOf(i) !== -1) tile.classList.add('merged');
        else if (anim.dir) tile.classList.add('slide-' + anim.dir);
        var def = ML.TILES[Math.min(lv, ML.MAX_LEVEL)];
        tile.innerHTML = '<span class="t-emoji">' + def.emoji + '</span><span class="t-name">' + def.name + '</span>';
        cell.appendChild(tile);
      }
      boardEl.appendChild(cell);
    }
    updateUI();
    updateEvolution();
  }

  function updateUI() {
    scoreEl.textContent = state.score;
    bestEl.textContent = state.best;
    undoBtn.disabled = !state.prev || state.adBusy || state.over;
    hintBtn.disabled = state.hints <= 0 || state.adBusy || state.over;
    hintBtn.textContent = '提示 (' + state.hints + ')';
    var def = ML.TILES[state.next] || ML.TILES[1];
    nextEmoji.textContent = def.emoji;
    nextEmoji.title = '下一块：' + def.name;
  }

  function showScorePop(points) {
    if (!points) return;
    scorePop.textContent = '+' + points;
    scorePop.classList.remove('show');
    void scorePop.offsetWidth;
    scorePop.classList.add('show');
    clearTimeout(popTimer);
    popTimer = setTimeout(function () { scorePop.classList.remove('show'); }, 750);
  }

  function newGame() {
    state.board = ML.newGame();
    state.score = 0;
    state.prev = null;
    state.over = false;
    state.won = false;
    state.adBusy = false;
    state.next = ML.randomLevel();
    state.hints = 3;
    state.lastDir = '';
    clearHint();
    closeModal(mergeModal);
    closeModal(adModal);
    clearInterval(adTimer);
    render();
  }

  function clearHint() {
    clearTimeout(hintTimer);
    boardEl.querySelectorAll('.tile.hint').forEach(function (t) { t.classList.remove('hint'); });
  }

  function doMove(dir) {
    if (state.over || state.adBusy) return;
    clearHint();
    var res = ML.move(state.board, dir, { level: state.next });
    if (!res.moved) return;
    state.prev = { board: state.board.slice(), score: state.score, next: state.next };
    state.board = res.board;
    state.score += res.gained;
    state.next = ML.randomLevel();
    state.lastDir = dir;
    if (state.score > state.best) {
      state.best = state.score;
      saveBest();
    }
    render({ spawn: res.spawn, merges: res.merges, dir: dir });
    showScorePop(res.gained);

    if (!state.won && res.maxMergedLevel >= ML.MAX_LEVEL) {
      state.won = true;
      setTimeout(showWin, 380);
    } else if (!ML.hasMoves(state.board)) {
      state.over = true;
      setTimeout(showGameOver, 380);
    }
  }

  function doHint() {
    if (state.hints <= 0) {
      window.QH && window.QH.toast('提示次数用完了，先自己找找看');
      return;
    }
    if (state.over || state.adBusy) return;
    clearHint();
    var pair = ML.findHint(state.board);
    if (!pair) {
      window.QH && window.QH.toast('现在没有相邻相同的果茶，先滑动棋盘找机会');
      return;
    }
    state.hints -= 1;
    updateUI();
    pair.forEach(function (idx) {
      var cell = boardEl.children[idx];
      var tile = cell && cell.querySelector('.tile');
      if (tile) tile.classList.add('hint');
    });
    hintTimer = setTimeout(clearHint, 2200);
  }

  function showWin() {
    document.getElementById('mergeModalEmoji').textContent = '🍹';
    document.getElementById('mergeModalTitle').textContent = '合出招牌大满贯！';
    document.getElementById('mergeModalDesc').textContent = '当前得分 ' + state.score + ' 分，最高分 ' + state.best + ' 分。可以继续挑战更高分，或者开一局新的。';
    document.getElementById('mergeContinueBtn').hidden = false;
    mergeModal.classList.add('open');
  }

  function showGameOver() {
    document.getElementById('mergeModalEmoji').textContent = '🧋';
    document.getElementById('mergeModalTitle').textContent = '这杯先喝到这儿';
    document.getElementById('mergeModalDesc').textContent = '本局得分 ' + state.score + ' 分，最高分 ' + state.best + ' 分。再来一局试试更高分吧。';
    document.getElementById('mergeContinueBtn').hidden = true;
    mergeModal.classList.add('open');
  }

  function closeModal(el) {
    if (el) el.classList.remove('open');
  }

  /* ---------- 新手引导 ---------- */
  function openTutorial() {
    clearTimeout(hintTimer);
    tutorialModal.classList.add('open');
  }
  function closeTutorial() {
    tutorialModal.classList.remove('open');
    try { localStorage.setItem(TUTORIAL_KEY, '1'); } catch (e) {}
  }

  /* ---------- 模拟激励视频撤销 ---------- */
  function openAd() {
    if (!state.prev || state.adBusy) return;
    state.adBusy = true;
    adRemain = 3;
    adCountEl.textContent = '广告播放中，还剩 3 秒…';
    adClaimBtn.disabled = true;
    adClaimBtn.textContent = '看完了，撤销上一步';
    adModal.classList.add('open');
    updateUI();
    clearInterval(adTimer);
    adTimer = setInterval(function () {
      adRemain -= 1;
      if (adRemain > 0) {
        adCountEl.textContent = '广告播放中，还剩 ' + adRemain + ' 秒…';
      } else {
        clearInterval(adTimer);
        adCountEl.textContent = '广告播放完成，可以领取奖励了';
        adClaimBtn.disabled = false;
        adClaimBtn.textContent = '领取奖励：撤销上一步';
      }
    }, 1000);
  }
  function closeAd() {
    clearInterval(adTimer);
    adModal.classList.remove('open');
    state.adBusy = false;
    updateUI();
  }
  function claimUndo() {
    if (!state.prev) return;
    clearInterval(adTimer);
    adModal.classList.remove('open');
    state.board = state.prev.board;
    state.score = state.prev.score;
    state.next = state.prev.next;
    state.prev = null;
    state.adBusy = false;
    state.over = false;
    render();
    window.QH && window.QH.toast('已撤销上一步');
  }

  function anyModalOpen() {
    return !!document.querySelector('.modal.open');
  }

  /* ---------- 事件 ---------- */
  document.querySelectorAll('[data-dir]').forEach(function (btn) {
    btn.addEventListener('click', function () { doMove(btn.getAttribute('data-dir')); });
  });
  hintBtn.addEventListener('click', doHint);
  document.getElementById('helpBtn').addEventListener('click', openTutorial);
  document.getElementById('tutorialStart').addEventListener('click', closeTutorial);
  document.getElementById('tutorialClose').addEventListener('click', closeTutorial);
  tutorialModal.addEventListener('click', function (e) { if (e.target === this) closeTutorial(); });

  document.addEventListener('keydown', function (e) {
    if (anyModalOpen()) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    var map = {
      ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
      a: 'left', d: 'right', w: 'up', s: 'down', A: 'left', D: 'right', W: 'up', S: 'down'
    };
    var dir = map[e.key];
    if (!dir) return;
    e.preventDefault();
    doMove(dir);
  });

  var touchStart = null;
  boardEl.addEventListener('touchstart', function (e) {
    if (!e.changedTouches || !e.changedTouches.length) return;
    var t = e.changedTouches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  boardEl.addEventListener('touchend', function (e) {
    if (!touchStart || !e.changedTouches || !e.changedTouches.length) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchStart.x;
    var dy = t.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) doMove(dx > 0 ? 'right' : 'left');
    else doMove(dy > 0 ? 'down' : 'up');
  }, { passive: true });

  restartBtn.addEventListener('click', newGame);
  document.getElementById('mergeRestartBtn').addEventListener('click', newGame);
  document.getElementById('mergeModalClose').addEventListener('click', function () { closeModal(mergeModal); });
  document.getElementById('mergeContinueBtn').addEventListener('click', function () { closeModal(mergeModal); });
  mergeModal.addEventListener('click', function (e) { if (e.target === this) closeModal(mergeModal); });

  undoBtn.addEventListener('click', openAd);
  document.getElementById('adClose').addEventListener('click', closeAd);
  adClaimBtn.addEventListener('click', claimUndo);
  adModal.addEventListener('click', function (e) { if (e.target === this) closeAd(); });

  buildEvolution();
  render();
  var seenTutorial = false;
  try { seenTutorial = localStorage.getItem(TUTORIAL_KEY) === '1'; } catch (e) {}
  if (!seenTutorial) setTimeout(openTutorial, 260);
})();
