/* 青禾互动 · 小游戏维护巡检 */
(function () {
  'use strict';

  var PLANS = [
    {
      id: 'once', name: '按次', price: '¥200 - 400 / 次', short: '按次维护',
      desc: '单次 bug 修复或小改动，适合偶发需求',
      sla: '1～3 个工作日处理（视排期）',
      list: ['适合上线稳定、偶尔改 bug 的项目', '单次起 200 元，复杂问题先评估再报价', '不含新增功能、美术重做与平台费用']
    },
    {
      id: 'basic', name: '基础', price: '¥500 / 月', short: '基础维护包',
      desc: '每月 2 小时内小修与平台基础适配',
      sla: '工作日响应 · 一般问题 2 个工作日内',
      list: ['每月累计 2 小时内简单修复与适配', '平台基础适配提醒与提审协助', '适合刚上线、版本更新不频繁的小游戏']
    },
    {
      id: 'standard', name: '标准', price: '¥1,000 / 月', short: '标准维护包',
      desc: '每月 5 小时内修复与适配，优先响应',
      sla: 'P0 24h 内 · P1 48h 内 · 月度巡检',
      list: ['每月累计 5 小时内修复与平台适配', '优先响应 + 每次提审协助 + 月度巡检摘要', '适合在投活动、持续获客的小游戏']
    }
  ];
  var CHECKS = [
    { id: 'build', t: '安装包 / 构建可复现，保留最近一个稳定版本' },
    { id: 'rules', t: '核对平台最新审核规则与 SDK 版本' },
    { id: 'core', t: '登录、分享、广告回调、存档、支付逐项真机验证' },
    { id: 'perf', t: '首屏加载、崩溃与卡顿监控' },
    { id: 'infra', t: '域名、服务器、SSL 证书与第三方服务到期检查' },
    { id: 'backup', t: '数据备份可恢复，关键配置有记录' },
    { id: 'compliance', t: '隐私政策、素材授权与内容合规复查' },
    { id: 'feedback', t: '玩家反馈与 bug 清单归档、排优先级' },
    { id: 'version', t: '版本更新记录与热更 / 回滚方案' },
    { id: 'license', t: '软著、备案、ICP、版号等资质有效期与主体信息检查' }
  ];
  var STORAGE_KEY = 'qh_maint_check_v1';
  var state = { plan: 'standard', checks: {} };
  try {
    var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (raw && raw.plan && raw.checks) state = { plan: raw.plan, checks: raw.checks };
  } catch (e) {}
  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }
  function plan() {
    for (var i = 0; i < PLANS.length; i++) if (PLANS[i].id === state.plan) return PLANS[i];
    return PLANS[2];
  }

  var planBox = document.getElementById('planOptions');
  var listBox = document.getElementById('maintChecklist');
  var priceEl = document.getElementById('maintPrice');
  var descEl = document.getElementById('maintDesc');
  var slaEl = document.getElementById('maintSla');
  var infoListEl = document.getElementById('maintList');
  var summaryEl = document.getElementById('maintSummary');

  function renderPlans() {
    planBox.innerHTML = PLANS.map(function (p) {
      return '<label class="plan-card' + (p.id === state.plan ? ' featured' : '') + '">' +
        (p.id === 'standard' ? '<span class="pc-badge">常用</span>' : '') +
        '<input type="radio" name="maintPlan" value="' + p.id + '"' + (p.id === state.plan ? ' checked' : '') + ' style="position:absolute;opacity:0;pointer-events:none">' +
        '<span class="pc-name">' + p.name + '维护' + '</span>' +
        '<div class="pc-price">' + p.price.replace(' / 月', '<small> / 月</small>').replace(' / 次', '<small> / 次</small>') + '</div>' +
        '<ul>' + p.list.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></label>';
    }).join('');
    planBox.querySelectorAll('input[name="maintPlan"]').forEach(function (input) {
      input.addEventListener('change', function () {
        state.plan = input.value;
        save();
        renderPlans();
        update();
      });
    });
  }

  function renderChecks() {
    listBox.innerHTML = CHECKS.map(function (c) {
      return '<label class="check-item"><input type="checkbox" data-mkey="' + c.id + '"' + (state.checks[c.id] ? ' checked' : '') + '>' +
        '<span class="ci-body"><span class="ci-title">' + c.t + '</span></span></label>';
    }).join('');
    listBox.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        state.checks[cb.getAttribute('data-mkey')] = cb.checked;
        if (!cb.checked) delete state.checks[cb.getAttribute('data-mkey')];
        save();
        update();
      });
    });
  }

  function update() {
    var p = plan();
    priceEl.textContent = p.price;
    descEl.textContent = p.short + ' · ' + p.desc;
    slaEl.textContent = p.sla;
    infoListEl.innerHTML = p.list.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    var done = CHECKS.filter(function (c) { return state.checks[c.id]; });
    var todo = CHECKS.filter(function (c) { return !state.checks[c.id]; });
    summaryEl.value = [
      '【维护巡检摘要 · 青禾互动】',
      '方案：' + p.short + '（' + p.price + '）',
      '服务时效：' + p.sla,
      '巡检完成：' + done.length + ' / ' + CHECKS.length + ' 项',
      '未完成项：' + (todo.length ? todo.map(function (c) { return c.t; }).join('；') : '无'),
      '备注：维护只包含 bug 修复、平台适配与审核配合，不含新增功能、美术重做、服务器与第三方费用；具体以《维护说明》与合同为准。'
    ].join('\n');
  }

  document.getElementById('copyMaintBtn').addEventListener('click', function () {
    if (window.QH) window.QH.copyText(summaryEl.value, '巡检摘要已复制');
  });

  renderPlans();
  renderChecks();
  update();
})();
