/* 青禾互动 · 需求表生成 */
(function () {
  'use strict';

  var PLATFORMS = ['微信小游戏', '抖音小游戏', 'H5 活动页', 'TapTap / 其他', '还没确定'];
  var ASSETS = ['需求文档', '参考案例', '已有源码', '美术素材', '只有想法', '需要协助软著/备案'];

  var platBox = document.getElementById('intakePlatforms');
  var assetBox = document.getElementById('intakeAssets');
  var summaryEl = document.getElementById('intakeSummary');

  platBox.innerHTML = PLATFORMS.map(function (p) {
    return '<label class="check-chip"><input type="checkbox" name="intakePlatform" value="' + p + '"><span><b>' + p + '</b></span></label>';
  }).join('');
  assetBox.innerHTML = ASSETS.map(function (p) {
    return '<label class="check-chip"><input type="checkbox" name="intakeAsset" value="' + p + '"><span><b>' + p + '</b></span></label>';
  }).join('');

  function val(id) {
    var el = document.getElementById(id);
    var v = el ? el.value.trim() : '';
    return v || '待沟通';
  }
  function checked(name) {
    var arr = Array.prototype.slice.call(document.querySelectorAll('input[name="' + name + '"]:checked')).map(function (x) { return x.value; });
    return arr.length ? arr.join('、') : '待沟通';
  }

  document.getElementById('genIntakeBtn').addEventListener('click', function () {
    var lines = [
      '【项目需求表 · 青禾互动】',
      '日期：' + new Date().toLocaleDateString('zh-CN'),
      '称呼：' + val('clientName'),
      '门店 / 品牌 / 项目：' + val('brand'),
      '联系方式：' + val('contact'),
      '所在城市：' + val('city'),
      '服务类型：' + val('projectType'),
      '主要用途：' + val('usage'),
      '上线平台：' + checked('intakePlatform'),
      '现有素材：' + checked('intakeAsset'),
      '玩法 / 功能需求：' + val('features'),
      '参考案例 / 链接：' + val('reference'),
      '上线主体资质：' + val('entity'),
      '期望上线时间：' + val('launchDate'),
      '预算范围：' + val('budget'),
      '是否需要维护：' + val('maintenance'),
      '其他补充：' + val('notes')
    ];
    summaryEl.value = lines.join('\n');
    if (window.QH) window.QH.toast('需求摘要已生成，请复制发送');
  });


  // 从「小程序选配器」带入选配清单
  (function () {
    var fromBuilder = /[?&]from=builder/.test(location.search);
    var saved = '';
    try { saved = localStorage.getItem('qh_builder_summary') || ''; } catch (e) {}
    if (!saved) return;
    var f = document.getElementById('features');
    if (fromBuilder && f && !f.value.trim()) f.value = saved;
    var notes = document.getElementById('notes');
    if (fromBuilder && notes && !notes.value.trim()) notes.value = '来自「小程序选配器」的选配清单，已带入玩法/功能需求；请补充称呼、联系方式与期望时间。';
    if (fromBuilder && window.QH) window.QH.toast('已带入你的选配清单，补充信息后生成摘要');
  })();

  document.getElementById('printIntakeBtn').addEventListener('click', function () {
    if (!summaryEl.value) {
      if (window.QH) window.QH.toast('先点一下「生成需求摘要」再打印');
      return;
    }
    window.print();
  });
})();
