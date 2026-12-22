/* 青禾互动 · 果茶合成 Demo */
(function () {
  'use strict';

  var ML = window.MergeLogic;
  var boardEl = document.getElementById('mergeBoard');
  if (!ML || !boardEl) return;
  var scoreEl = document.getElementById('scoreVal');
  var bestEl = document.getElementById('bestVal');
  var undoBtn = document.getElementById('undoBtn');
  var restartBtn = document.getElementById('restartBtn');
  var mergeModal = document.getElementById('mergeModal');
  var adModal = document.getElementById('adModal');
  var adCountEl = document.getElementById('adCount');
  var adClaimBtn = document.getElementById('adClaimBtn');
  var BEST_KEY = 'qh_merge_best_v1';

  var state = {
    board: ML.newGame(),
    score: 0,
    best: loadBest(),
    prev: null,
    over: false,
    won: false,
    adBusy: false
  };
  var adTimer = null;
  var adRemain = 3;

  function loadBest() {
    var n = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
    return isNaN(n) ? 0 : n;
  }
  function saveBest() {
    try { localStorage.setItem(BEST_KEY, String(state.best)); } catch (e) {}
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
        if (merges.indexOf(i) !== -1) tile.classList.add('merged');
        var def = ML.TILES[Math.min(lv, ML.MAX_LEVEL)];
        tile.innerHTML = '<span class="t-emoji">' + def.emoji + '</span><span class="t-name">' + def.name + '</span>';
        cell.appendChild(tile);
      }
      boardEl.appendChild(cell);
    }
    updateUI();
  }

  function updateUI() {
    scoreEl.textContent = state.score;
    bestEl.textContent = state.best;
    undoBtn.disabled = !state.prev || state.adBusy;
  }

  function newGame() {
    state.board = ML.newGame();
    state.score = 0;
    state.prev = null;
    state.over = false;
    state.won = false;
    closeModal(mergeModal);
    render();
  }

  function doMove(dir) {
    if (state.over || state.adBusy) return;
    var res = ML.move(state.board, dir);
    if (!res.moved) return;
    state.prev = { board: state.board.slice(), score: state.score };
    state.board = res.board;
    state.score += res.gained;
    if (state.score > state.best) {
      state.best = state.score;
      saveBest();
    }
    render({ spawn: res.spawn, merges: res.merges });

    if (!state.won && res.maxMergedLevel >= ML.MAX_LEVEL) {
      state.won = true;
      setTimeout(showWin, 380);
    } else if (!ML.hasMoves(state.board)) {
      state.over = true;
      setTimeout(showGameOver, 380);
    }
  }

  function showWin() {
    document.getElementById('mergeModalEmoji').textContent = '🍹';
    document.getElementById('mergeModalTitle').textContent = '合出招牌大满贯！';
    document.getElementById('mergeModalDesc').textContent = '当前得分 ' + state.score + ' 分。可以继续挑战更高分，或者开一局新的。';
    document.getElementById('mergeContinueBtn').hidden = false;
    document.getElementById('mergeModal').classList.add('open');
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

  render();
})();
