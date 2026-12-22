/* 青禾互动 · 小游戏上架自检清单 */
(function () {
  'use strict';

  var PLATFORMS = [
    {
      id: 'wx',
      name: '微信小游戏',
      intro: '个人可以注册微信小游戏（平台有数量上限）；纯广告变现一般不需要版号，但需按平台要求完成小游戏备案等流程；含内购需要企业主体和版号。以下为准备清单，具体以微信小游戏后台与官方文档最新要求为准。',
      tip: '官方入口：<a href="https://developers.weixin.qq.com/minigame/introduction/guide/" target="_blank" rel="noopener">微信小游戏开发文档</a>。资质、备案与流量主条件会调整，提交前请在后台核对当前要求。',
      groups: [
        { title: '主体与资质', items: [
          { id: 'wx-1', t: '注册微信小游戏账号（个人 / 企业主体）', d: '主体类型会影响可开通的能力、账号数量上限与结算方式。', tag: '必查', cls: 'must' },
          { id: 'wx-2', t: '核对软件著作权 / 授权材料', d: '按类目与审核要求准备；著作权人需与账号主体一致，不一致时准备授权链文件。', tag: '建议', cls: '' },
          { id: 'wx-3', t: '完成小游戏备案与 ICP 备案', d: '按微信后台流程提交，周期以监管与平台受理进度为准，建议与开发并行准备。', tag: '必查', cls: 'must' },
          { id: 'wx-4', t: '版号（仅内购 / 付费需要）', d: '含虚拟支付 / 内购时需要，且需要企业主体；纯广告变现（IAA）一般不需要。', tag: '按需', cls: 'opt' },
          { id: 'wx-5', t: '核对主体、结算与发票信息', d: '提前确认收款账户、结算周期和开票信息，避免上线后卡在结算。', tag: '必查', cls: 'must' }
        ]},
        { title: '内容与合规', items: [
          { id: 'wx-6', t: '隐私政策、用户协议与适龄提示', d: '收集信息要明示；有用户输入或 UGC 时配置内容安全机制。', tag: '必查', cls: 'must' },
          { id: 'wx-7', t: '素材与玩法版权自查', d: '图片、音乐、字体、角色与玩法来源合法，不碰抄袭换皮与未授权素材。', tag: '必查', cls: 'must' },
          { id: 'wx-8', t: '无诱导分享 / 诱导关注 / 违规广告', d: '不强制分享解锁，广告频次、形式与跳转符合平台规范。', tag: '必查', cls: 'must' }
        ]},
        { title: '技术与提审', items: [
          { id: 'wx-9', t: '包体、首屏加载与性能优化', d: '控制首包大小与加载时间，兼顾低端机与弱网环境。', tag: '必查', cls: 'must' },
          { id: 'wx-10', t: '登录、分享、存档、广告 SDK 真机联调', d: '重点测激励视频回调、分享卡片、断网恢复与存档一致性。', tag: '建议', cls: '' },
          { id: 'wx-11', t: '名称、图标、截图、介绍与测试说明', d: '名称/图标不侵权、不夸大宣传；给审核人员写清测试路径和体验方式。', tag: '必查', cls: 'must' }
        ]},
        { title: '上线与变现', items: [
          { id: 'wx-12', t: '开通流量主（如做广告变现）', d: '需满足平台用户量或条件后申请，具体门槛以官方后台为准。', tag: '按需', cls: 'opt' },
          { id: 'wx-13', t: '体验版真机验收与多机型测试', d: '核心流程无阻断、无严重 bug，验收后再提审。', tag: '必查', cls: 'must' },
          { id: 'wx-14', t: '上线巡检、数据监控与回滚备份', d: '保留可回滚版本，监控崩溃与关键数据。', tag: '建议', cls: '' }
        ]}
      ]
    },
    {
      id: 'dy',
      name: '抖音小游戏',
      intro: '抖音小游戏个人可以注册（以平台公告为准）；通常要求官方软件著作权登记，并需按平台要求完成备案；含内购需要版号和对应主体资质；广告流量主需满足平台条件（如激励视频通常要求前一日 DAU 达到门槛，以官方文档为准）。',
      tip: '官方入口：<a href="https://developer.open-douyin.com/docs/resource/zh-CN/mini-game/introduction/overview" target="_blank" rel="noopener">抖音小游戏开放平台文档</a>。软著、备案和流量主门槛请以后台最新说明为准。',
      groups: [
        { title: '主体与资质', items: [
          { id: 'dy-1', t: '注册抖音小游戏开发者账号（个人 / 企业）', d: '主体信息、管理员与收款信息保持一致，避免后续变更麻烦。', tag: '必查', cls: 'must' },
          { id: 'dy-2', t: '办理软件著作权登记（名称与游戏一致）', d: '通常要求可核验的官方登记证书，游戏名称、图标、启动页需保持一致；建议提前 1 个月以上准备。', tag: '必查', cls: 'must' },
          { id: 'dy-3', t: '完成小游戏备案 / ICP 备案', d: '按抖音开放平台流程提交，具体材料和周期以平台要求为准。', tag: '必查', cls: 'must' },
          { id: 'dy-4', t: '版号（仅内购 / 付费需要）', d: '含内购时需要版号与对应企业主体；纯广告变现一般不需要。', tag: '按需', cls: 'opt' }
        ]},
        { title: '内容与合规', items: [
          { id: 'dy-5', t: '素材与内容版权自查', d: '不使用未授权的图片、音乐、字体、角色或换皮玩法；保留素材授权证明。', tag: '必查', cls: 'must' },
          { id: 'dy-6', t: '隐私政策、用户协议与内容安全', d: '有用户输入或 UGC 时接入内容安全能力，明示收集的信息。', tag: '必查', cls: 'must' },
          { id: 'dy-7', t: '无诱导分享 / 违规广告 / 虚假宣传', d: '广告频次、激励方式与分享文案符合平台规范，不承诺收益。', tag: '必查', cls: 'must' }
        ]},
        { title: '技术与提审', items: [
          { id: 'dy-8', t: '包体、加载性能与抖音端适配', d: '真机测试启动、录屏、分享、返回等抖音端能力。', tag: '必查', cls: 'must' },
          { id: 'dy-9', t: '广告 SDK 与流量主条件核对', d: '如激励视频通常要求前一日 DAU 达到平台门槛，具体以官方最新规则为准。', tag: '按需', cls: 'opt' },
          { id: 'dy-10', t: '分享、录屏、侧边栏等能力按需接入', d: '按活动与传播需要选择，避免为加而加影响体验。', tag: '建议', cls: '' },
          { id: 'dy-11', t: '准备好图标、截图、介绍与测试路径', d: '素材符合尺寸与内容规范，给审核写清测试账号和复现路径。', tag: '必查', cls: 'must' }
        ]},
        { title: '上线与变现', items: [
          { id: 'dy-12', t: '真机验收与审核意见修改', d: '按审核意见逐条修改并留存记录，不伪造资质或刷量作弊。', tag: '必查', cls: 'must' },
          { id: 'dy-13', t: '数据监控、结算信息与回滚备份', d: '关注留存、广告回调与结算数据，保留线上版本备份。', tag: '建议', cls: '' }
        ]}
      ]
    },
    {
      id: 'taptap',
      name: 'TapTap 小游戏',
      intro: 'TapTap 小游戏对个人开发者相对友好，支持个人认证；上线前通常需要完成备案流程，广告变现政策与结算要求以 TapTap 官方最新文档为准。',
      tip: '官方入口：<a href="https://developer.taptap.cn/" target="_blank" rel="noopener">TapTap 开发者中心</a>。备案、广告与结算规则请以平台当前文档为准。',
      groups: [
        { title: '账号与资质', items: [
          { id: 'tt-1', t: '注册 TapTap 开发者账号并完成认证', d: '个人或企业认证，按平台指引提交资料。', tag: '必查', cls: 'must' },
          { id: 'tt-2', t: '完成上线前备案流程', d: '按 TapTap 当前要求提交，包含实名与备案相关材料。', tag: '必查', cls: 'must' },
          { id: 'tt-3', t: '素材与内容版权自查', d: '不使用未授权素材，保留授权或创作证明。', tag: '必查', cls: 'must' }
        ]},
        { title: '内容与合规', items: [
          { id: 'tt-4', t: '隐私政策与用户协议', d: '收集信息明示，提供联系方式与投诉入口。', tag: '必查', cls: 'must' },
          { id: 'tt-5', t: '无违规广告与诱导行为', d: '广告形式、频率和分享机制符合平台规则。', tag: '必查', cls: 'must' }
        ]},
        { title: '技术与上线', items: [
          { id: 'tt-6', t: '包体、性能与机型适配', d: '低端机启动、内存和加载速度测试。', tag: '必查', cls: 'must' },
          { id: 'tt-7', t: '广告 SDK 与结算信息核对', d: '如需广告变现，确认平台广告接入方式、分成与结算要求。', tag: '按需', cls: 'opt' },
          { id: 'tt-8', t: '商店素材：图标、截图、介绍与标签', d: '素材真实不夸大，截图与实际玩法一致。', tag: '必查', cls: 'must' },
          { id: 'tt-9', t: '提审测试与审核意见修改', d: '准备好测试路径与审核说明。', tag: '必查', cls: 'must' },
          { id: 'tt-10', t: '上线后的数据记录与版本备份', d: '关注留存与崩溃，保留可回滚版本。', tag: '建议', cls: '' }
        ]}
      ]
    },
    {
      id: 'h5',
      name: 'H5 活动页',
      intro: 'H5 活动页 / 网页小游戏不经过小游戏平台审核，但域名、服务器、隐私与内容合规仍需按实际场景处理；在微信内传播还会受外链与分享规则限制。',
      tip: '如果部署在中国大陆服务器上，域名通常需要完成 ICP 备案；涉及支付、发券、收集手机号等能力时，需要相应商户资质与隐私合规。',
      groups: [
        { title: '部署基础', items: [
          { id: 'h5-1', t: '域名与服务器（大陆服务器需 ICP 备案）', d: '提前确认域名归属、备案主体与解析，避免上线前卡住。', tag: '必查', cls: 'must' },
          { id: 'h5-2', t: 'HTTPS 证书与稳定部署', d: '配置有效证书，保留回滚版本与备份。', tag: '必查', cls: 'must' },
          { id: 'h5-3', t: '移动端适配与加载性能', d: '覆盖常见机型与微信内置浏览器，控制首屏加载时间。', tag: '必查', cls: 'must' }
        ]},
        { title: '内容与合规', items: [
          { id: 'h5-4', t: '隐私政策 / 用户协议（如收集信息）', d: '收集手机号、定位等信息时要明示用途并取得同意。', tag: '按需', cls: 'opt' },
          { id: 'h5-5', t: '素材与内容版权自查', d: '图片、音乐、字体、品牌元素均有授权或为客户提供并确认。', tag: '必查', cls: 'must' },
          { id: 'h5-6', t: '活动规则、免责说明与客服入口', d: '写清活动时间、参与条件、奖品与发放方式，减少纠纷。', tag: '建议', cls: '' },
          { id: 'h5-7', t: '微信内分享与外链规则核对', d: '分享标题、图标和落地页符合微信外链与诱导分享规则。', tag: '必查', cls: 'must' }
        ]},
        { title: '功能与上线', items: [
          { id: 'h5-8', t: '支付 / 发券 / 核销（如涉及）', d: '需要对应商户号与资质，核销接口提前联调。', tag: '按需', cls: 'opt' },
          { id: 'h5-9', t: '数据统计、备份与回滚', d: '接入基础统计，保留数据导出和回滚方案。', tag: '建议', cls: '' },
          { id: 'h5-10', t: '上线前真机与并发测试', d: '活动可能短时并发，提前压测并准备降级方案。', tag: '必查', cls: 'must' }
        ]}
      ]
    }
  ];

  var STORAGE_KEY = 'qh_launch_check_v1';
  var state = { platform: 'wx', checks: {} };
  try {
    var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (raw && raw.checks && raw.platform) state = { platform: raw.platform, checks: raw.checks };
  } catch (e) {}
  function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }
  function platform() {
    for (var i = 0; i < PLATFORMS.length; i++) if (PLATFORMS[i].id === state.platform) return PLATFORMS[i];
    return PLATFORMS[0];
  }
  function platformItems(p) {
    var items = [];
    p.groups.forEach(function (g) { g.items.forEach(function (it) { items.push(it); }); });
    return items;
  }
  function isChecked(id) { return !!state.checks[state.platform + ':' + id]; }

  var tabsEl = document.getElementById('platformTabs');
  var introEl = document.getElementById('platformIntro');
  var tipEl = document.getElementById('launchTip');
  var listEl = document.getElementById('launchChecklist');
  var progressEl = document.getElementById('launchProgress');
  var countEl = document.getElementById('launchCount');
  var readyEl = document.getElementById('launchReady');
  var readySubEl = document.getElementById('launchReadySub');
  var missEl = document.getElementById('launchMissList');
  var summaryEl = document.getElementById('launchSummary');

  function render() {
    var p = platform();
    tabsEl.innerHTML = PLATFORMS.map(function (x) {
      return '<button type="button" class="tab-btn' + (x.id === state.platform ? ' active' : '') + '" role="tab" aria-selected="' + (x.id === state.platform) + '" data-platform="' + x.id + '">' + x.name + '</button>';
    }).join('');
    introEl.textContent = p.intro;
    tipEl.innerHTML = p.tip;
    listEl.innerHTML = p.groups.map(function (g) {
      return '<div class="checklist-group-title">' + g.title + '</div>' + g.items.map(function (it) {
        var key = state.platform + ':' + it.id;
        return '<label class="check-item"><input type="checkbox" data-key="' + key + '"' + (state.checks[key] ? ' checked' : '') + '>' +
          '<span class="ci-body"><span class="ci-title">' + it.t + '<span class="ci-tag ' + it.cls + '">' + it.tag + '</span></span>' +
          '<span class="ci-desc">' + it.d + '</span></span></label>';
      }).join('');
    }).join('');

    tabsEl.querySelectorAll('[data-platform]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.platform = b.getAttribute('data-platform');
        save();
        render();
      });
    });
    listEl.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        state.checks[cb.getAttribute('data-key')] = cb.checked;
        if (!cb.checked) delete state.checks[cb.getAttribute('data-key')];
        save();
        updateSummary();
      });
    });
    updateSummary();
  }

  function updateSummary() {
    var p = platform();
    var items = platformItems(p);
    var checked = items.filter(function (it) { return isChecked(it.id); });
    var ratio = items.length ? Math.round(checked.length / items.length * 100) : 0;
    progressEl.style.width = ratio + '%';
    countEl.textContent = checked.length + ' / ' + items.length;
    readyEl.textContent = ratio + '%';
    readySubEl.textContent = '已准备 ' + checked.length + ' 项，共 ' + items.length + ' 项';

    var uncheckedMust = items.filter(function (it) { return !isChecked(it.id) && it.cls === 'must'; });
    var uncheckedOther = items.filter(function (it) { return !isChecked(it.id) && it.cls !== 'must'; });
    missEl.innerHTML = '';
    if (!uncheckedMust.length) {
      var li = document.createElement('li');
      li.textContent = '必查项已全部勾选，继续核对建议项与平台后台要求。';
      missEl.appendChild(li);
    } else {
      uncheckedMust.slice(0, 5).forEach(function (it) {
        var li = document.createElement('li');
        li.textContent = '待准备（必查）：' + it.t;
        missEl.appendChild(li);
      });
      if (uncheckedMust.length > 5) {
        var more = document.createElement('li');
        more.textContent = '还有 ' + (uncheckedMust.length - 5) + ' 项必查项未勾选';
        missEl.appendChild(more);
      }
    }

    var lines = [
      '【上架自检 · 青禾互动】',
      '平台：' + p.name,
      '准备度：' + ratio + '%（' + checked.length + ' / ' + items.length + ' 项已准备）',
      '必查未完成：' + (uncheckedMust.length ? uncheckedMust.map(function (x) { return x.t; }).join('；') : '无'),
      '其他未完成：' + (uncheckedOther.length ? uncheckedOther.slice(0, 6).map(function (x) { return x.t; }).join('；') + (uncheckedOther.length > 6 ? ' 等' : '') : '无'),
      '备注：清单仅作准备提醒，不代表平台审核结果；资质、备案、版号与流量主条件以平台最新官方要求为准；不承诺包过审。'
    ];
    summaryEl.value = lines.join('\n');
  }

  document.getElementById('resetPlatformBtn').addEventListener('click', function () {
    var p = platform();
    platformItems(p).forEach(function (it) { delete state.checks[state.platform + ':' + it.id]; });
    save();
    render();
    if (window.QH) window.QH.toast('已清空当前平台的勾选');
  });
  document.getElementById('copyLaunchBtn').addEventListener('click', function () {
    if (window.QH) window.QH.copyText(summaryEl.value, '自检结果已复制');
  });

  render();
})();
