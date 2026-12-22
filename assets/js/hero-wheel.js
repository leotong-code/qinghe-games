/* 首页手机样机里的装饰转盘 */
(function () {
  'use strict';
  var canvas = document.getElementById('heroWheel');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var SIZE = 640, CX = 320, CY = 320, R = 270;
  var PRIZES = [
    { label: '招牌免单', emoji: '🧋', color: '#1f5a44', fg: '#fffdf8' },
    { label: '第二杯半价', emoji: '🥤', color: '#f8e8bd', fg: '#1b2a23' },
    { label: '5元券', emoji: '🎟️', color: '#ea7440', fg: '#fffdf8' },
    { label: '小料免费', emoji: '🍮', color: '#d5e886', fg: '#1b2a23' },
    { label: '再来一次', emoji: '🔄', color: '#2e7359', fg: '#fffdf8' },
    { label: '谢谢参与', emoji: '🍃', color: '#f4d5a3', fg: '#1b2a23' }
  ];
  var n = PRIZES.length, seg = Math.PI * 2 / n, rotation = 0.25;

  ctx.clearRect(0, 0, SIZE, SIZE);
  // 外圈
  ctx.beginPath(); ctx.arc(CX, CY, R + 32, 0, Math.PI * 2); ctx.fillStyle = '#fffdf8'; ctx.fill();
  ctx.beginPath(); ctx.arc(CX, CY, R + 30, 0, Math.PI * 2); ctx.strokeStyle = '#1f5a44'; ctx.lineWidth = 5; ctx.stroke();
  // 灯点
  for (var d = 0; d < 24; d++) {
    var a = d / 24 * Math.PI * 2;
    ctx.beginPath(); ctx.arc(CX + Math.cos(a) * (R + 16), CY + Math.sin(a) * (R + 16), 4, 0, Math.PI * 2);
    ctx.fillStyle = d % 2 ? '#ea7440' : '#c9e265'; ctx.fill();
  }
  // 扇区
  for (var i = 0; i < n; i++) {
    var center = -Math.PI / 2 + rotation + i * seg;
    var start = center - seg / 2;
    ctx.beginPath(); ctx.moveTo(CX, CY); ctx.arc(CX, CY, R, start, center + seg / 2); ctx.closePath();
    ctx.fillStyle = PRIZES[i].color; ctx.fill();
    ctx.strokeStyle = '#fffdf8'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.translate(CX, CY); ctx.rotate(center + Math.PI / 2);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '44px "Apple Color Emoji","Segoe UI Emoji",sans-serif';
    ctx.fillText(PRIZES[i].emoji, 0, -206);
    ctx.font = '700 22px "PingFang SC","Microsoft YaHei",sans-serif';
    ctx.fillStyle = PRIZES[i].fg;
    ctx.fillText(PRIZES[i].label, 0, -144);
    ctx.restore();
  }
  // 中心
  ctx.beginPath(); ctx.arc(CX, CY, 96, 0, Math.PI * 2); ctx.fillStyle = '#fffdf8'; ctx.fill();
  ctx.strokeStyle = '#1f5a44'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#1f5a44'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '800 30px "Songti SC","STSong",serif';
  ctx.fillText('抽奖', CX, CY - 6);
  ctx.font = '500 13px "PingFang SC",sans-serif';
  ctx.fillStyle = '#ea7440';
  ctx.fillText('点我试试', CX, CY + 24);
})();
