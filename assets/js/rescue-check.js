/* 青禾互动 · 小游戏源码救急体检 */
(function () {
  'use strict';

  var SYMPTOMS = [
    { id: 'build', name: '项目跑不起来 / 编译报错', sub: '依赖缺失、引擎版本不匹配、打包失败', w: 1 },
    { id: 'review', name: '审核被拒 / 提审不通过', sub: '类目、资质、内容、技术或素材问题', w: 1 },
    { id: 'ad', name: '广告无法展示 / 回调异常', sub: '激励视频、插屏、Banner 接入问题', w: 1 },
    { id: 'api', name: '分享 / 登录 / 支付 / 存档异常', sub: '接口报错、回调丢失、数据不一致', w: 1 },
    { id: 'perf', name: '卡顿 / 闪退 / 包体过大', sub: '加载慢、内存高、低端机兼容', w: 2 },
    { id: 'feature', name: '想加功能 / 改 UI / 换素材', sub: '新增玩法、页面、排行榜、后台等', w: 2 },
    { id: 'platform', name: '需要适配新平台', sub: '微信 / 抖音 / TapTap / H5 之间迁移', w: 1 },
    { id: 'lost', name: '源码不完整 / 找不到原开发者', sub: '只有部分代码或安装包', w: 2 },
    { id: 'other', name: '其他问题', sub: '可以在需求表里补充说明', w: 1 }
  ];
  var SOURCES = [
    { id: 'full', name: '有完整源码', sub: '能编译运行，有工程文件', mul: 1 },
    { id: 'partial', name: '只有部分源码', sub: '缺页面、缺资源或缺后端', mul: 1.4 },
    { id: 'package', name: '只有安装包 / 演示', sub: '没有源码，需要评估是否重做', mul: 1.8 },
    { id: 'locked', name: '源码加密 / 绑授权', sub: '编译正常但被锁，不接破解', mul: 1.5 }
  ];
  var PLATFORMS = ['微信小游戏', '抖音小游戏', 'H5 活动页', 'TapTap / 其他'];

  var state = { symptoms: [], source: 'full', platforms: ['微信小游戏'] };
  var form = document.getElementById('rescueForm');
  var symBox = document.getElementById('symptomOptions');
  var srcBox = document.getElementById('sourceOptions');
  var platBox = document.getElementById('rescuePlatforms');
  var priceEl = document.getElementById('rescuePrice');
  var timeEl = document.getElementById('rescueTime');
  var modeEl = document.getElementById('rescueMode');
  var listEl = document.getElementById('rescueList');
  var summaryEl = document.getElementById('rescueSummary');

  function money(n) { return '¥' + Number(n).toLocaleString('zh-CN'); }
  function round100(n) { return Math.round(n / 100) * 100; }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }

  function build() {
    symBox.innerHTML = SYMPTOMS.map(function (s) {
      return '<label class="check-chip"><input type="checkbox" name="symptom" value="' + s.id + '"' + (state.symptoms.indexOf(s.id) !== -1 ? ' checked' : '') + '>' +
        '<span><b>' + s.name + '</b><small>' + s.sub + '</small></span></label>';
    }).join('');
    srcBox.innerHTML = SOURCES.map(function (s) {
      return '<label class="option-card"><input type="radio" name="source" value="' + s.id + '"' + (state.source === s.id ? ' checked' : '') + '>' +
        '<b>' + s.name + '</b><small>' + s.sub + '</small></label>';
    }).join('');
    platBox.innerHTML = PLATFORMS.map(function (p) {
      return '<label class="check-chip"><input type="checkbox" name="platform" value="' + p + '"' + (state.platforms.indexOf(p) !== -1 ? ' checked' : '') + '>' +
        '<span><b>' + p + '</b></span></label>';
    }).join('');
  }

  function sync() {
    state.symptoms = Array.prototype.slice.call(form.querySelectorAll('input[name="symptom"]:checked')).map(function (x) { return x.value; });
    var src = form.querySelector('input[name="source"]:checked');
    state.source = src ? src.value : 'full';
    state.platforms = Array.prototype.slice.call(form.querySelectorAll('input[name="platform"]:checked')).map(function (x) { return x.value; });
  }

  function calc() {
    var srcObj = find(SOURCES, state.source) || SOURCES[0];
    var picked = SYMPTOMS.filter(function (s) { return state.symptoms.indexOf(s.id) !== -1; });
    var priceText, timeText, modeText = '诊断费可抵后续开发';
    var list = [];
    var summaryLines = [];

    if (!picked.length) {
      priceText = '¥99 诊断';
      timeText = '先诊断，再给出明确修复方案';
      list = [
        '先勾选你遇到的问题，右侧会给出初步判断与参考区间',
        '99 元诊断：看源码结构、复现问题、给出修复清单，可抵后续开发费',
        '需要提供：源码包 / 复现步骤 / 报错截图 / 平台后台截图'
      ];
    } else {
      var weight = picked.reduce(function (sum, s) { return sum + s.w; }, 0);
      if (state.platforms.length > 1) weight += 1;
      var low = round100((600 + weight * 200) * srcObj.mul);
      var high = round100((1200 + weight * 500) * srcObj.mul);
      if (low < 800) low = 800;
      if (high > 12000) high = 12000;
      if (high <= low) high = low + 500;
      var dLow = Math.min(15, 1 + Math.floor(weight / 2));
      var dHigh = Math.min(25, 3 + weight * 2);
      priceText = money(low) + ' - ' + money(high);
      timeText = '预计排查 + 修复 ' + dLow + '～' + dHigh + ' 个工作日';
      modeText = '先诊断（99 元可抵）再定修复范围';
      if (state.source === 'package' || state.source === 'locked') {
        list.push('源码不完整 / 加密：可能需要重做或先做代码评估，以上为初步估算；不接破解授权锁');
      }
      if (state.symptoms.indexOf('review') !== -1) list.push('审核问题：先定位驳回原因（资质 / 内容 / 技术），资质材料需要客户主体配合');
      if (state.symptoms.indexOf('ad') !== -1) list.push('广告问题：请准备平台后台截图、SDK 版本、复现步骤与报错日志');
      if (state.symptoms.indexOf('lost') !== -1) list.push('源码缺失：如只有安装包，需要先判断是补源码、重构还是重做');
      list.push('建议先做 99 元诊断：看源码结构 + 复现问题 + 给出修复清单，费用可抵后续开发');
      list.push('不包含：软著 / 备案 / 版号代办、服务器与第三方费用；不承诺审核或收益结果');
    }

    priceEl.textContent = priceText;
    timeEl.textContent = timeText;
    modeEl.textContent = modeText;
    listEl.innerHTML = list.slice(0, 6).map(function (x) { return '<li>' + x + '</li>'; }).join('');

    summaryLines = [
      '【源码救急体检 · 青禾互动】',
      '遇到的问题：' + (picked.length ? picked.map(function (s) { return s.name; }).join('；') : '待补充'),
      '源码情况：' + srcObj.name,
      '目标平台：' + (state.platforms.length ? state.platforms.join('、') : '待确认'),
      '初步判断：' + priceText + '；' + timeText,
      '下一步：先做 99 元诊断（可抵开发费），再确认修复范围与排期。',
      '请准备：源码包 / 复现步骤 / 报错截图 / 平台后台驳回或数据截图 / 已上线链接（如有）。',
      '说明：参考区间需结合实际代码与复现情况确认；不接破解授权锁、伪造资质、绕过审核或侵权换皮。'
    ];
    summaryEl.value = summaryLines.join('\n');
  }

  form.addEventListener('change', function () { sync(); calc(); });
  document.getElementById('copyRescueBtn').addEventListener('click', function () {
    if (window.QH) window.QH.copyText(summaryEl.value, '体检结果已复制');
  });

  build();
  sync();
  calc();
})();
