/* 青禾互动 · 果茶合成核心逻辑（4x4 合成玩法）
   可在浏览器与 Node 中复用，便于单元测试。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MergeLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SIZE = 4;
  var TILES = [
    null,
    { emoji: '🍋', name: '柠檬片' },
    { emoji: '🍇', name: '青提' },
    { emoji: '🍓', name: '草莓' },
    { emoji: '🥭', name: '芒果' },
    { emoji: '🍑', name: '蜜桃' },
    { emoji: '🥝', name: '奇异果' },
    { emoji: '🍍', name: '菠萝' },
    { emoji: '🥥', name: '椰椰' },
    { emoji: '🧋', name: '果茶' },
    { emoji: '🍹', name: '大满贯' }
  ];
  var MAX_LEVEL = TILES.length - 1;

  function createBoard() {
    return new Array(SIZE * SIZE).fill(0);
  }

  function emptyIndices(board) {
    var out = [];
    for (var i = 0; i < board.length; i++) if (board[i] === 0) out.push(i);
    return out;
  }

  function randomLevel(rng) {
    var rnd = rng || Math.random;
    return rnd() < 0.9 ? 1 : 2;
  }

  function placeTile(board, level, rng) {
    var empty = emptyIndices(board);
    if (!empty.length) return -1;
    var rnd = rng || Math.random;
    var idx = empty[Math.floor(rnd() * empty.length)];
    board[idx] = level;
    return idx;
  }

  function addRandom(board) {
    return placeTile(board, randomLevel(), Math.random);
  }

  function newGame(randomFn) {
    var rnd = randomFn || Math.random;
    var board = createBoard();
    // 初始放两个 1 级（或小概率 2 级）
    placeTile(board, randomLevel(rnd), rnd);
    placeTile(board, randomLevel(rnd), rnd);
    return board;
  }

  function lineIndices(dir) {
    var lines = [];
    var r, c, i, line;
    for (i = 0; i < SIZE; i++) {
      line = [];
      for (var j = 0; j < SIZE; j++) {
        if (dir === 'left') { r = i; c = j; }
        else if (dir === 'right') { r = i; c = SIZE - 1 - j; }
        else if (dir === 'up') { r = j; c = i; }
        else if (dir === 'down') { r = SIZE - 1 - j; c = i; }
        else throw new Error('unknown direction: ' + dir);
        line.push(r * SIZE + c);
      }
      lines.push(line);
    }
    return lines;
  }

  /* 返回 { board, moved, gained, merges, maxMergedLevel } */
  function slide(board, dir) {
    var next = board.slice();
    var lines = lineIndices(dir);
    var moved = false;
    var gained = 0;
    var merges = [];
    var maxMergedLevel = 0;

    lines.forEach(function (idxs) {
      var vals = [];
      idxs.forEach(function (idx) { if (next[idx] !== 0) vals.push(next[idx]); });
      var result = [];
      var mergedAt = [];
      var i = 0;
      while (i < vals.length) {
        if (i + 1 < vals.length && vals[i] === vals[i + 1]) {
          var newVal = vals[i] === MAX_LEVEL ? MAX_LEVEL : vals[i] * 2;
          result.push(newVal);
          mergedAt.push(result.length - 1);
          gained += newVal * 10;
          if (newVal > maxMergedLevel) maxMergedLevel = newVal;
          i += 2;
        } else {
          result.push(vals[i]);
          i += 1;
        }
      }
      while (result.length < SIZE) result.push(0);
      for (var k = 0; k < SIZE; k++) {
        if (next[idxs[k]] !== result[k]) moved = true;
        next[idxs[k]] = result[k];
      }
      mergedAt.forEach(function (pos) { merges.push(idxs[pos]); });
    });

    return { board: next, moved: moved, gained: gained, merges: merges, maxMergedLevel: maxMergedLevel };
  }

  /* 完整一步：滑动、计分、按需生成新块 */
  function move(board, dir, options) {
    var opts = options || {};
    var rnd = opts.random || Math.random;
    var res = slide(board, dir);
    if (!res.moved) {
      return { board: board, moved: false, gained: 0, merges: [], spawn: -1, maxMergedLevel: 0 };
    }
    var spawn = -1;
    var spawnLevel = 0;
    if (opts.spawn !== false) {
      spawnLevel = opts.level || randomLevel(rnd);
      spawn = placeTile(res.board, spawnLevel, rnd);
    }
    res.spawn = spawn;
    res.spawnLevel = spawnLevel;
    return res;
  }

  /* 找出任意一对相邻且相同的果茶块，用于提示 */
  function findHint(board) {
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var idx = r * SIZE + c;
        var v = board[idx];
        if (!v) continue;
        if (c + 1 < SIZE && board[idx + 1] === v) return [idx, idx + 1];
        if (r + 1 < SIZE && board[idx + SIZE] === v) return [idx, idx + SIZE];
      }
    }
    return null;
  }

  function hasMoves(board) {
    if (emptyIndices(board).length) return true;
    for (var r = 0; r < SIZE; r++) {
      for (var c = 0; c < SIZE; c++) {
        var v = board[r * SIZE + c];
        if (c + 1 < SIZE && board[r * SIZE + c + 1] === v) return true;
        if (r + 1 < SIZE && board[(r + 1) * SIZE + c] === v) return true;
      }
    }
    return false;
  }

  function maxLevel(board) {
    var m = 0;
    for (var i = 0; i < board.length; i++) if (board[i] > m) m = board[i];
    return m;
  }

  return {
    SIZE: SIZE,
    TILES: TILES,
    MAX_LEVEL: MAX_LEVEL,
    createBoard: createBoard,
    newGame: newGame,
    randomLevel: randomLevel,
    placeTile: placeTile,
    addRandom: addRandom,
    slide: slide,
    move: move,
    findHint: findHint,
    hasMoves: hasMoves,
    maxLevel: maxLevel,
    lineIndices: lineIndices
  };
});
