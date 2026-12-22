/* 青禾互动 · 生意体检（8 题，本地计算） */
(function () {
  'use strict';
  var form = document.getElementById('checkForm');
  if (!form) return;

  var PREFIX = '../';
  var KEYS = ['stage', 'industry', 'stores', 'pain', 'activity', 'system', 'budget', 'timing'];
  var STAGE_LABELS = { prepare: '筹备中 / 准备开业', new: '开业 3 个月内', operating: '已营业半年以上' };
  var STORE_LABELS = { '1': '1 家', '2-5': '2～5 家', '5plus': '5 家以上' };
  var BUDGET_LABELS = { trial: '先花 99 元做体检', low: '3,000 元以内', mid: '3,000～10,000 元', high: '1 万元以上' };
  var TIMING_LABELS = { week: '本周就想启动', month: '本月内', later: '先了解，不着急' };
  var PAIN_LABELS = {
    open: '新店没人知道', acquire: '没新客、不会拍', convert: '来了留不住',
    loyalty: '老客吃完就走', retain: '消息回不过来、差评没人管', unsure: '还没想好 / 都有一点'
  };
  var INDUSTRY_NAMES = {
    food: '餐饮', beauty: '美业 / 生活美容', retail: '零售 / 母婴 / 宠物', leisure: '休闲娱乐 / 文旅',
    education: '教育培训', services: '生活服务', ecommerce: '本地电商 / 社区团购', local: '其他本地小店'
  };

  var STAGE_INFO = {
    open: {
      step: '01', name: '开张期', stageQuote: '新店没人知道',
      focus: '先让周边的人知道你、愿意来：开业小游戏 + 数字人视频 2～3 条 + 海报/菜单/价目表 + 活动文案 + 30 天活动日历。',
      combo: '开张包', price: '3,999～6,999 元 / 次',
      note: '5～7 个工作日交付；开业时间紧可先做“海报 + 菜单 + 小游戏”三件套（按报价单约定）。',
      later: ['获客月包', '复购活动包', '省心月包'],
      href: PREFIX + 'solutions/open/index.html'
    },
    acquire: {
      step: '02', name: '获客期', stageQuote: '没新客、不会拍',
      focus: '先把内容和活动跑起来：数字人短视频 12～20 条/月 + 每月档期活动 + 海报文案 + 月度内容排期。',
      combo: '获客月包', price: '1,499～2,999 元 / 月',
      note: '按月交付，建议先做 3 个月：第一个月搭排期，第二个月按数据调整，第三个月沉淀模板。',
      later: ['复购活动包', '承接包', '省心月包'],
      href: PREFIX + 'solutions/acquire/index.html'
    },
    convert: {
      step: '03', name: '承接期', stageQuote: '来了留不住',
      focus: '把预约、点单、会员、优惠券接住：先看可点击原型确认流程，再按主体资质用模板/合作方交付小程序。',
      combo: '承接包', price: '3,999～9,999 元 / 次 + 维护 500～1,000 元/月',
      note: '1～3 周；需你提供真实主体、对应类目资质与商户号；储值/预付谨慎，不默认包含，不承诺包过审。',
      later: ['获客月包', '复购活动包', '省心月包'],
      href: PREFIX + 'solutions/convert/index.html'
    },
    loyalty: {
      step: '04', name: '复购期', stageQuote: '老客吃完就走',
      focus: '给老客一个再来的理由：集卡 / 抽奖 / 刮刮乐活动 + 复购券规则 + 活动海报文案与核销说明。',
      combo: '复购活动包', price: '1,999～4,999 元 / 次 或 599～1,499 元 / 月',
      note: '3～7 个工作日/次；活动规则、奖品、库存、券门槛需你确认；拼团/接龙/积分先给规则与原型方案，按需评估。',
      later: ['承接包', '获客月包', '省心月包'],
      href: PREFIX + 'solutions/loyalty/index.html'
    },
    retain: {
      step: '05', name: '留存期', stageQuote: '消息回不过来、差评没人管',
      focus: '把客服、评价、维护变成流程：AI 客服话术库 + 评价回复模板 + 维护巡检 + 月度复盘；AI 起草、人工确认。',
      combo: '省心月包', price: '499～999 元 / 月',
      note: 'AI 起草、人工确认后使用；不刷好评、不删差评、不冒充顾客；食安/投诉/法律纠纷必须转人工处理，非 24 小时真人客服。',
      later: ['获客月包', '复购活动包'],
      href: PREFIX + 'solutions/retain/index.html'
    }
  };

  var resStage = document.getElementById('resStage');
  var resQuote = document.getElementById('resQuote');
  var resFocusBlock = document.getElementById('resFocusBlock');
  var resComboBlock = document.getElementById('resComboBlock');
  var resLaterBlock = document.getElementById('resLaterBlock');
  var resFocus = document.getElementById('resFocus');
  var resComboName = document.getElementById('resComboName');
  var resComboPrice = document.getElementById('resComboPrice');
  var resComboNote = document.getElementById('resComboNote');
  var resLater = document.getElementById('resLater');
  var resStageLink = document.getElementById('resStageLink');
  var summaryText = document.getElementById('summaryText');
  var progressBar = document.getElementById('checkProgressBar');
  var progressText = document.getElementById('checkProgressText');
  var hint = document.getElementById('checkHint');
  var checkLead = document.getElementById('checkLead');
  var checkSubmit = document.getElementById('checkSubmit');

  var current = null;

  function readData() {
    var fd = new FormData(form);
    var d = {};
    KEYS.forEach(function (k) { d[k] = fd.get(k) || ''; });
    return d;
  }
  function countAnswered(d) {
    return KEYS.filter(function (k) { return d[k]; }).length;
  }
  function computeStage(d) {
    if (d.pain && d.pain !== 'unsure') return d.pain;
    if (d.stage === 'prepare' || d.stage === 'new') return 'open';
    if (d.activity === 'none') return 'acquire';
    if (d.system === 'none') return 'convert';
    if (d.activity === 'sometimes') return 'loyalty';
    return 'loyalty';
  }
  function personalize(stage, d) {
    var base = STAGE_INFO[stage];
    var out = {
      combo: base.combo, price: base.price, note: base.note, focus: base.focus
    };
    if (d.budget === 'trial') {
      out.combo = '先做 99 元生意体检 + ' + base.combo + '（按需）';
      out.price = '99 元体检（可抵后续服务）';
      out.note = base.note + ' 预算不着急：先做 99 元体检，把问题和优先级写清，再决定要不要做套餐。';
    } else if (d.budget === 'low') {
      if (stage === 'open') {
        out.combo = '开张单项（小游戏 / 海报 / 菜单等，按需）';
        out.price = '1,999～4,999 元（视范围）';
        out.note = '预算 3,000 元以内：建议先做最关键的单项，不硬凑整包；具体以报价单为准。';
      } else if (stage === 'acquire') {
        out.combo = '获客月包 · 基础档（12 条/月）或先单月试跑';
        out.price = '1,499 元 / 月起';
        out.note = '预算 3,000 元以内：建议先做 12 条/月基础档或先跑 1 个月，看节奏再续；不含投流与拍摄。';
      } else if (stage === 'convert') {
        out.combo = '先做可点击原型 + 单项配置（完整小程序需预留资质与第三方费用）';
        out.price = '按范围评估（可能 1,000～3,000 元）';
        out.note = '预算 3,000 元以内不建议硬上完整小程序：先原型确认流程，或等预算充足再上线真实系统；小程序需主体资质与商户号。';
      } else if (stage === 'loyalty') {
        out.combo = '复购活动单项（集卡 / 转盘 / 复购券，按需）';
        out.price = '1,999 元起（按报价单）';
        out.note = '预算 3,000 元以内：先做一个活动玩法 + 复购券规则，先跑一期验证，再考虑月包。';
      } else {
        out.combo = '省心月包 · 基础版';
        out.price = '499～999 元 / 月';
        out.note = '预算 3,000 元以内：省心月包本身在区间内；先做 1 个月，确认响应时效与巡检范围。';
      }
    } else if (d.budget === 'high') {
      if (stage === 'open') {
        out.combo = '开张包 + 可选获客月包起手';
        out.price = '开张包 3,999～6,999 元 / 次';
        out.note = '预算 1 万元以上：可以开张包 + 获客月包/复购活动组合，先开张再按月接上。';
      } else if (stage === 'acquire') {
        out.combo = '获客月包 + 复购活动包（按需）';
        out.price = '获客月包 1,499～2,999 元/月 + 活动按需';
        out.note = '预算 1 万元以上：建议获客月包 + 复购活动包组合，内容与活动同步跑。';
      } else if (stage === 'convert') {
        out.combo = '承接包 + 维护 / 获客月包组合';
        out.price = '承接包 3,999～9,999 元 + 维护 500～1,000 元/月';
        out.note = '预算 1 万元以上：承接包可加维护或获客月包，把上线后的使用与内容接上；储值谨慎。';
      } else if (stage === 'loyalty') {
        out.combo = '复购活动包 + 承接 / 获客组合';
        out.price = '复购活动包 1,999～4,999 元/次 + 按需';
        out.note = '预算 1 万元以上：可做复购活动 + 承接（会员/优惠券）或获客月包组合。';
      } else {
        out.combo = '省心月包 + 获客月包组合';
        out.price = '省心月包 499～999 元/月 + 获客月包 1,499～2,999 元/月';
        out.note = '预算 1 万元以上：可与获客月包/复购活动打包，减少多头对接。';
      }
    }
    return out;
  }

  function buildSummary(d, stage, rec, noteExtra) {
    var ind = INDUSTRY_NAMES[d.industry] || d.industry;
    var name = (document.getElementById('leadName').value || '').trim();
    var contact = (document.getElementById('leadContact').value || '').trim();
    var lines = [
      '【生意体检摘要】青禾互动 · 仅供初步判断',
      '门店：' + ind + ' · ' + (STORE_LABELS[d.stores] || d.stores) + ' · ' + (STAGE_LABELS[d.stage] || d.stage),
      '最头疼：' + (PAIN_LABELS[d.pain] || d.pain) + '（' + STAGE_INFO[stage].name + '）',
      '现状：活动 ' + ({ none: '基本没做', sometimes: '偶尔做', monthly: '每月都做' }[d.activity] || '-') + '；会员/预约/点餐小程序 ' + ({ none: '没有', unused: '有但没怎么用', used: '用得不错' }[d.system] || '-'),
      '预算：' + (BUDGET_LABELS[d.budget] || d.budget) + ' / 月 · 计划：' + (TIMING_LABELS[d.timing] || d.timing),
      '判断：你在第 ' + STAGE_INFO[stage].step + ' 步「' + STAGE_INFO[stage].name + '」——' + STAGE_INFO[stage].stageQuote,
      '最该先补：' + rec.focus,
      '推荐组合：' + rec.combo,
      '参考价格：' + rec.price,
      '说明：' + rec.note + (noteExtra ? ' ' + noteExtra : ''),
      '可以暂缓：' + STAGE_INFO[stage].later.join('、')
    ];
    if (name || contact) lines.push('联系：' + [name, contact].filter(Boolean).join(' / '));
    lines.push('（体检结果仅供参考，不构成报价或效果承诺；来自青禾互动生意体检工具）');
    return lines.join('\n');
  }

  function updateSummary() {
    if (!current) return;
    summaryText.value = buildSummary(current.d, current.stage, current.rec, current.noteExtra);
  }

  function updateProgress(d) {
    var n = countAnswered(d);
    progressText.textContent = '已答 ' + n + ' / 8';
    progressBar.style.width = Math.round(n / 8 * 100) + '%';
    if (n === 8) {
      hint.textContent = '已生成结果，可复制摘要发给我们';
    } else {
      hint.textContent = '还差 ' + (8 - n) + ' 题，答完会自动生成结果';
    }
    return n;
  }

  function renderResult(d) {
    var n = countAnswered(d);
    if (n < 8) {
      current = null;
      resStage.textContent = '还差 ' + (8 - n) + ' 题';
      resQuote.textContent = '答完全部 8 题后，这里会出现：阶段判断、最该先补的模块、推荐组合与参考预算。';
      resFocusBlock.hidden = true;
      resComboBlock.hidden = true;
      resLaterBlock.hidden = true;
      resStageLink.href = PREFIX + 'solutions/index.html';
      resStageLink.textContent = '先看五阶段总览 →';
      summaryText.value = '';
      return;
    }
    var stage = computeStage(d);
    var base = STAGE_INFO[stage];
    var rec = personalize(stage, d);
    var noteExtra = '';
    if ((d.stage === 'prepare' || d.stage === 'new') && stage !== 'open') {
      noteExtra = '注意：你的店还在开业 3 个月内，通常建议先做开张期（开张包），再叠加你选的“' + PAIN_LABELS[d.pain] + '”。';
    } else if (d.pain === 'unsure') {
      noteExtra = '你还没确定最痛的点，以上是按门店阶段与现状的初步推测。';
    }
    if (d.timing === 'week') {
      noteExtra += (noteExtra ? ' ' : '') + '时间较紧：先确认素材与确认人，排期以双方确认为准。';
    } else if (d.timing === 'later') {
      noteExtra += (noteExtra ? ' ' : '') + '不着急：可以先看样板/Demo 与预算，再决定什么时候开始。';
    }
    current = { d: d, stage: stage, rec: rec, noteExtra: noteExtra };

    resStage.textContent = '第 ' + base.step + ' 步 · ' + base.name + '：' + base.stageQuote;
    var ind = INDUSTRY_NAMES[d.industry] || d.industry;
    resQuote.textContent = '行业：' + ind + ' · ' + (STORE_LABELS[d.stores] || d.stores) + ' · 预算：' + (BUDGET_LABELS[d.budget] || d.budget) + ' · 开始：' + (TIMING_LABELS[d.timing] || d.timing);
    resFocus.textContent = '针对' + ind + '：' + rec.focus;
    resComboName.textContent = rec.combo;
    resComboPrice.textContent = rec.price;
    resComboNote.textContent = rec.note + (noteExtra ? ' ' + noteExtra : '');
    resLater.innerHTML = base.later.map(function (x) { return '<span>' + x + '</span>'; }).join('');
    resFocusBlock.hidden = false;
    resComboBlock.hidden = false;
    resLaterBlock.hidden = false;
    resStageLink.href = base.href;
    resStageLink.textContent = '查看' + base.name + '方案 →';
    checkLead.hidden = false;
    updateSummary();
  }

  function handleChange() {
    var d = readData();
    updateProgress(d);
    renderResult(d);
  }

  form.addEventListener('change', handleChange);
  form.addEventListener('input', function (e) {
    if (e.target && e.target.name) handleChange();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = readData();
    updateProgress(d);
    renderResult(d);
    var n = countAnswered(d);
    if (n < 8) {
      var missing = KEYS.filter(function (k) { return !d[k]; })[0];
      var el = form.querySelector('input[name="' + missing + '"]');
      if (el) {
        var box = el.closest('.check-q');
        if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (window.QH) window.QH.toast('还有 ' + (8 - n) + ' 题没选，答完就能生成结果');
      return;
    }
    if (window.QH) window.QH.toast('体检结果已生成，可复制摘要发给我们');
    var panel = document.getElementById('checkResult');
    if (panel && window.innerWidth < 900) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  form.addEventListener('reset', function () {
    window.setTimeout(function () {
      current = null;
      resStage.textContent = '先选一选左边的问题';
      resQuote.textContent = '答完 8 题后，这里会出现：阶段判断、最该先补的模块、推荐组合与参考预算。';
      resFocusBlock.hidden = true;
      resComboBlock.hidden = true;
      resLaterBlock.hidden = true;
      resStageLink.href = PREFIX + 'solutions/index.html';
      resStageLink.textContent = '查看对应阶段方案 →';
      summaryText.value = '';
      checkLead.hidden = false;
      updateProgress(readData());
    }, 0);
  });

  document.getElementById('leadName').addEventListener('input', updateSummary);
  document.getElementById('leadContact').addEventListener('input', updateSummary);

  document.getElementById('copyCheckBtn').addEventListener('click', function () {
    if (!current) {
      if (window.QH) window.QH.toast('请先答完 8 题生成体检结果');
      return;
    }
    updateSummary();
    if (window.QH) {
      window.QH.copyText(summaryText.value, '已复制体检摘要，可粘贴发到闲鱼 / 微信');
    } else {
      summaryText.select();
      document.execCommand('copy');
    }
  });

  // 初始化
  if (checkLead) checkLead.hidden = false;
  handleChange();
})();
