/* 青禾互动 · 需求估价器 */
(function () {
  'use strict';

  var TYPES = [
    { id: 'marketing', name: '营销互动', sub: '转盘 / 刮刮乐 / 集卡 / 答题等门店活动', low: 2999, high: 4999, days: [5, 7], note: '模板改造或轻量互动游戏，含 H5 部署' },
    { id: 'casual', name: '休闲小游戏', sub: '打地鼠 / 贪吃蛇 / 接物 / 翻牌等轻玩法', low: 6000, high: 12000, days: [12, 18], note: '轻定制休闲小游戏，含基础计分与存档' },
    { id: 'quiz', name: '答题闯关', sub: '品牌答题 / 培训考核 / 知识竞赛', low: 2999, high: 5999, days: [6, 10], note: '含题库结构、计时计分与结果页' },
    { id: 'rescue', name: '源码二开 / 救急', sub: '跑不起来 / 审核被拒 / 接广告 / 改功能', low: 800, high: 3000, days: [2, 7], note: '按问题复杂度评估，先诊断再报价' },
    { id: 'launch', name: '上架协助 / 提审', sub: '打包、材料整理、提交与配合修改', low: 300, high: 800, days: [1, 3], note: '不含软著 / 备案 / 版号代办和平台费用' },
    { id: 'maintenance', name: '维护包', sub: '修 bug、平台适配、审核配合', low: 500, high: 1000, days: [0, 0], monthly: true, note: '按月计费，具体范围见维护说明' },
    { id: 'custom', name: '从零定制', sub: '从需求、原型到上线与维护', low: 15000, high: 30000, days: [20, 35], note: '建议先做需求诊断与原型确认' }
  ];
  var PLATFORMS = [
    { id: 'wx', name: '微信小游戏', sub: '需主体 / 备案，内购需版号' },
    { id: 'dy', name: '抖音小游戏', sub: '需软著 / 备案，以平台要求为准' },
    { id: 'h5', name: 'H5 活动页', sub: '部署到客户域名或服务器' },
    { id: 'other', name: 'TapTap / 其他', sub: '需适配与平台审核' }
  ];
  var ASSETS = [
    { id: 'doc', name: '需求文档', sub: '玩法 / 功能清单' },
    { id: 'ref', name: '参考案例', sub: '截图 / 链接 / 竞品' },
    { id: 'code', name: '已有源码', sub: '可二开或救急' },
    { id: 'art', name: '已有美术', sub: '图标 / 角色 / 场景 / 音乐' },
    { id: 'idea', name: '只有想法', sub: '需要一起梳理' }
  ];
  var ADDONS = [
    { id: 'skin', name: '品牌换肤 / 美术定制', sub: '配色、图标、角色、场景', low: 1500, high: 3500, days: [3, 5] },
    { id: 'admin', name: '后台配置 / 数据导出', sub: '奖项、题库、内容可配置', low: 1000, high: 2000, days: [2, 3] },
    { id: 'backend', name: '后端存档 / 排行榜', sub: '登录、云存档、好友排行', low: 1000, high: 3000, days: [2, 4] },
    { id: 'ad', name: '广告位接入 / SDK', sub: '激励视频、插屏、Banner', low: 500, high: 1500, days: [1, 2] },
    { id: 'share', name: '分享 / 邀请机制', sub: '分享卡片、邀请奖励', low: 500, high: 1000, days: [1, 1] },
    { id: 'pay', name: '支付 / 内购对接', sub: '需企业主体 + 版号', low: 2000, high: 5000, days: [3, 5], warn: '需企业主体 + 版号' },
    { id: 'multi', name: '多语言 / 出海适配', sub: '文案、资源与包体适配', low: 1500, high: 3000, days: [2, 4] }
  ];

  var params = new URLSearchParams(location.search);
  var queryType = params.get('type');
  var state = {
    type: TYPES.some(function (t) { return t.id === queryType; }) ? queryType : 'marketing',
    platforms: ['wx'],
    assets: [],
    addons: [],
    urgency: 'normal'
  };

  var typeBox = document.getElementById('typeOptions');
  var platformBox = document.getElementById('platformOptions');
  var assetBox = document.getElementById('assetOptions');
  var addonBox = document.getElementById('addonOptions');
  var platformBlock = document.getElementById('platformBlock');
  var assetBlock = document.getElementById('assetBlock');
  var addonBlock = document.getElementById('addonBlock');
  var urgencyBlock = document.getElementById('urgencyBlock');
  var priceEl = document.getElementById('resultPrice');
  var daysEl = document.getElementById('resultDays');
  var modeEl = document.getElementById('payMode');
  var listEl = document.getElementById('resultList');
  var summaryEl = document.getElementById('summaryText');
  var form = document.getElementById('estimatorForm');

  function money(n) { return '¥' + Number(n).toLocaleString('zh-CN'); }
  function typeObj() { return TYPES.filter(function (t) { return t.id === state.type; })[0] || TYPES[0]; }
  function names(list, ids) { return list.filter(function (x) { return ids.indexOf(x.id) !== -1; }).map(function (x) { return x.name; }); }
  function addonsVisible() { return ['launch', 'maintenance'].indexOf(state.type) === -1; }
  function urgencyVisible() { return state.type !== 'maintenance'; }

  function buildOptions() {
    typeBox.innerHTML = TYPES.map(function (t) {
      return '<label class="option-card"><input type="radio" name="type" value="' + t.id + '"' + (t.id === state.type ? ' checked' : '') + '>' +
        '<b>' + t.name + '</b><small>' + t.sub + '</small><span class="opt-price">' + (t.monthly ? money(t.low) + '～' + money(t.high) + '/月' : money(t.low) + ' 起') + '</span></label>';
    }).join('');

    platformBox.innerHTML = PLATFORMS.map(function (p) {
      return '<label class="check-chip"><input type="checkbox" name="platform" value="' + p.id + '"' + (state.platforms.indexOf(p.id) !== -1 ? ' checked' : '') + '>' +
        '<span><b>' + p.name + '</b><small>' + p.sub + '</small></span></label>';
    }).join('');

    assetBox.innerHTML = ASSETS.map(function (p) {
      return '<label class="check-chip"><input type="checkbox" name="asset" value="' + p.id + '"' + (state.assets.indexOf(p.id) !== -1 ? ' checked' : '') + '>' +
        '<span><b>' + p.name + '</b><small>' + p.sub + '</small></span></label>';
    }).join('');

    addonBox.innerHTML = ADDONS.map(function (a) {
      return '<label class="check-chip"><input type="checkbox" name="addon" value="' + a.id + '"' + (state.addons.indexOf(a.id) !== -1 ? ' checked' : '') + '>' +
        '<span><b>' + a.name + ' <span class="add">+' + money(a.low) + '～' + money(a.high) + '</span></b><small>' + a.sub + (a.warn ? '（' + a.warn + '）' : '') + '</small></span></label>';
    }).join('');
  }

  function syncState() {
    var typeInput = form.querySelector('input[name="type"]:checked');
    if (typeInput) state.type = typeInput.value;
    state.platforms = Array.prototype.slice.call(form.querySelectorAll('input[name="platform"]:checked')).map(function (x) { return x.value; });
    state.assets = Array.prototype.slice.call(form.querySelectorAll('input[name="asset"]:checked')).map(function (x) { return x.value; });
    state.addons = Array.prototype.slice.call(form.querySelectorAll('input[name="addon"]:checked')).map(function (x) { return x.value; });
    var urg = form.querySelector('input[name="urgency"]:checked');
    state.urgency = urg ? urg.value : 'normal';
  }

  function calc() {
    var t = typeObj();
    var isMonthly = !!t.monthly;
    var showAddons = addonsVisible() && isMonthly === false;
    var showUrgency = urgencyVisible();
    addonBlock.hidden = !showAddons;
    urgencyBlock.hidden = !showUrgency;
    assetBlock.hidden = state.type === 'maintenance';
    var pNames = names(PLATFORMS, state.platforms);
    var aNames = names(ASSETS, state.assets);
    var pickedAddons = showAddons ? ADDONS.filter(function (a) { return state.addons.indexOf(a.id) !== -1; }) : [];
    var addonNames = pickedAddons.map(function (a) { return a.name; });

    var priceText, daysText, modeText;
    var list = [];

    if (isMonthly) {
      priceText = money(t.low) + ' - ' + money(t.high) + ' / 月';
      daysText = '按月服务 · 长期';
      modeText = '按月 / 按季预付';
      list = [
        '含：bug 修复、平台基础适配、审核配合（按维护说明）',
        '不含：新增功能、美术重做、第三方平台 / 服务器费用',
        '可按次计费，或升级为标准维护包'
      ];
    } else {
      var low = t.low, high = t.high;
      var dLow = t.days[0], dHigh = t.days[1];
      if (state.platforms.length > 1) {
        low += 1500; high += 3000; dLow += 2; dHigh += 4;
      }
      pickedAddons.forEach(function (a) {
        low += a.low; high += a.high; dLow += a.days[0]; dHigh += a.days[1];
      });
      if (showUrgency && state.urgency === 'urgent') {
        low = Math.round(low * 1.25 / 500) * 500;
        high = Math.round(high * 1.25 / 500) * 500;
        dLow = Math.max(1, Math.ceil(dLow * 0.75));
        dHigh = Math.max(1, Math.ceil(dHigh * 0.75));
      }
      priceText = money(low) + ' - ' + money(high);
      daysText = '预计 ' + dLow + '～' + dHigh + ' 个工作日';
      modeText = '一次性项目 · 常规 433 分期';
      list.push(t.note);
      list.push('平台：' + (pNames.length ? pNames.join(' / ') : '未选择平台'));
      if (pickedAddons.length) list.push('加项：' + addonNames.join('、'));
      if (state.platforms.length > 1) list.push('已自动计入多平台适配：+¥1,500～¥3,000');
      if (state.urgency === 'urgent' && showUrgency) list.push('已计入加急费用：+25%');
      if (state.assets.indexOf('idea') !== -1) list.push('只有想法：建议先做 99 元需求诊断，费用可抵后续开发');
      if (state.assets.indexOf('code') !== -1 && state.type !== 'rescue') list.push('已有源码：可先评估代码质量，再确定二开范围');
      if (state.type === 'launch') list.push('上架结果取决于平台审核与客户主体资质，不承诺包过审');
      list.push('不含：软著 / 备案 / 版号 / 服务器 / 第三方素材授权');
    }

    priceEl.textContent = priceText;
    daysEl.textContent = daysText;
    modeEl.textContent = modeText;
    listEl.innerHTML = list.slice(0, 7).map(function (item) { return '<li>' + item + '</li>'; }).join('');

    var summary = [
      '【需求摘要 · 青禾互动】',
      '项目类型：' + t.name,
      '目标平台：' + (pNames.length ? pNames.join('、') : '待确认'),
      '已有素材：' + (aNames.length ? aNames.join('、') : '暂无说明'),
      '加项功能：' + (addonNames.length ? addonNames.join('、') : '无'),
      '期望周期：' + (showUrgency && state.urgency === 'urgent' ? '加急（视排期）' : '正常排期'),
      '参考报价：' + priceText,
      '预估工期：' + daysText,
      '备注：以上为参考区间，最终以需求表和排期确认为准；不包含软著/备案/版号/服务器等费用，不承诺任何收益或审核结果。',
      '请补充：项目用途 / 参考案例 / 品牌素材 / 期望上线时间 / 客户主体类型。'
    ].join('\n');
    summaryEl.value = summary;
  }

  form.addEventListener('change', function () {
    syncState();
    calc();
  });

  document.getElementById('copySummaryBtn').addEventListener('click', function () {
    if (window.QH) window.QH.copyText(summaryEl.value, '需求摘要已复制，可粘贴到闲鱼私信');
  });

  buildOptions();
  syncState();
  calc();
})();
