/* 青禾互动 · 品牌答题闯关 Demo */
(function () {
  'use strict';

  var root = document.getElementById('quizInner');
  if (!root) return;

  var PACKS = [
    {
      id: 'brand',
      name: '茶饮品牌 · 会员答题',
      emoji: '🧋',
      desc: '适合门店会员日、新品活动与品牌互动，题目和解析都可以换成你的品牌内容。',
      questions: [
        { q: '门店常见的「四季春」属于哪一类茶？', options: ['绿茶', '乌龙茶', '红茶', '花草茶'], answer: 1, explain: '四季春是乌龙茶的一个品种，香气清扬，常用于奶茶和纯茶饮品。' },
        { q: '一杯 500ml 的「少糖」奶茶，通常比「全糖」少加多少糖？', options: ['约 10%', '约 30%', '约 70%', '没有区别'], answer: 1, explain: '常见糖度中，少糖通常指七分糖，相比全糖大约减少 30% 的糖。' },
        { q: '「珍珠」的主要原料是？', options: ['椰肉', '木薯淀粉', '仙草', '布丁粉'], answer: 1, explain: '珍珠一般以木薯淀粉为主要原料制作，煮熟后呈 Q 弹口感。' },
        { q: '想让柠檬片更快释放香气，下面哪种做法更合适？', options: ['整颗丢入杯中', '轻压出汁后再加入', '高温久煮', '先冷冻再直接放入'], answer: 1, explain: '轻压柠檬片可以破坏部分果肉细胞，让香气和汁水更容易释放，同时避免苦涩。' },
        { q: '按照国家标准，饮品标注「无糖」时，每 100ml 的含糖量应不超过？', options: ['0.5g', '5g', '10g', '50g'], answer: 0, explain: '国标规定，每 100ml 或 100g 中糖含量不超过 0.5g 才可以声称「无糖或不含糖」。' },
        { q: '门店做抽奖或集卡活动时，下面哪种做法更稳妥？', options: ['把活动规则、门槛和有效期写清楚', '只在聊天里口头承诺', '先虚标原价再打折', '必须转发朋友圈才能领奖'], answer: 0, explain: '活动规则透明、门槛和有效期写清楚，能减少纠纷，也更符合平台和消费者权益保护要求。' },
        { q: '顾客点单选择「去冰」，通常是指？', options: ['完全不加冰块', '只加一小勺冰', '加冰沙', '必须做成热饮'], answer: 0, explain: '去冰一般指不加入冰块，具体出品温度与容量可按门店标准执行。' },
        { q: '新品试饮活动最值得记录的数据是？', options: ['参与者的口味反馈与后续转化', '当天天气', '只统计送出了多少杯', '不需要记录'], answer: 0, explain: '试饮的目的在于验证口味和带动转化，反馈与核销/复购数据比单纯送出去多少杯更有意义。' }
      ]
    },
    {
      id: 'service',
      name: '新员工培训 · 服务与食安',
      emoji: '📋',
      desc: '适合门店新人培训与考核，可加入及格线、补考、证书和错题统计。',
      questions: [
        { q: '食品安全操作中，洗手时间建议不少于？', options: ['10 秒', '20 秒', '3 分钟', '冲一下即可'], answer: 1, explain: '建议用流动水和洗手液揉搓至少 20 秒，并注意指尖、指缝和手腕。' },
        { q: '需要冷藏的食材，应保存在多少温度以下？', options: ['4℃', '10℃', '20℃', '30℃'], answer: 0, explain: '常见冷藏要求为 0～4℃ 左右，具体以食材包装和门店食安规范为准。' },
        { q: '发现原料的保质期标签模糊、无法确认时，应该？', options: ['继续使用', '先冷藏再用', '立即停用并上报', '清洗后使用'], answer: 2, explain: '无法确认保质期的原料存在食安风险，应立即停用、隔离并上报店长处理。' },
        { q: '顾客反馈饮品口味不对，第一步应该怎么做？', options: ['先解释是顾客的问题', '先道歉并了解具体情况', '直接让顾客重新下单', '不理会'], answer: 1, explain: '先倾听和确认问题，再按门店流程重做、退换或记录反馈，避免情绪升级。' },
        { q: '冰箱里的生食和熟食应该怎么放？', options: ['混放在一起', '分区密封存放', '都放最上层', '不需要分开'], answer: 1, explain: '生熟食品应分区、密封存放，避免交叉污染；熟食一般放在上层。' },
        { q: '使用清洁剂清洗器具后，下一步应该？', options: ['直接使用', '用清水彻底冲洗', '用抹布随手擦干即可', '不需要处理'], answer: 1, explain: '清洁剂残留可能污染食品，使用后必须用清水彻底冲洗干净。' },
        { q: '门店发生轻微烫伤，首先应该？', options: ['涂抹牙膏', '用流动冷水持续冲淋降温', '挑破水泡', '不用处理'], answer: 1, explain: '轻微烫伤应先用流动冷水冲淋降温，严重时及时就医；不要涂牙膏或挑破水泡。' },
        { q: '交接班时最重要的是？', options: ['口头随意说一句', '交接遗留问题、库存与设备状态', '只交接现金', '不需要交接'], answer: 1, explain: '交接班应覆盖未完成事项、库存、设备状态和顾客遗留问题，减少遗漏。' }
      ]
    },
    {
      id: 'life',
      name: '会员日 · 生活小知识',
      emoji: '🌿',
      desc: '适合商场、美业、社区门店的会员互动，用轻松题目带动参与和分享。',
      questions: [
        { q: '成年人每天建议饮水量大约是？', options: ['500ml', '1500～1700ml', '5000ml', '越少越好'], answer: 1, explain: '《中国居民膳食指南（2022）》建议成年男性每天饮水约 1700ml，女性约 1500ml。' },
        { q: '下面哪种水果的维生素 C 含量相对更高？', options: ['苹果', '鲜枣', '香蕉', '梨'], answer: 1, explain: '鲜枣的维生素 C 含量在常见水果中名列前茅，远高于苹果和梨。' },
        { q: '绿叶菜放进冰箱，哪种保存方式更合适？', options: ['直接敞口放', '用厨房纸吸湿后密封冷藏', '泡在水里一周', '放冷冻室长期保存'], answer: 1, explain: '绿叶菜水分多、易腐烂，吸去表面水分后密封冷藏能延长保鲜时间。' },
        { q: '按照国家标准，饮料标注「0 糖」时，每 100ml 含糖量不超过？', options: ['0.5g', '5g', '10g', '50g'], answer: 0, explain: '每 100ml 含糖量不超过 0.5g，才可以标注「无糖或不含糖」。' },
        { q: '长时间看手机后，较好的护眼方法是？', options: ['不停滴眼药水', '每 20 分钟远眺 20 秒左右', '关灯继续看', '用力揉眼睛'], answer: 1, explain: '可以试试「20-20-20」法则：每看近处 20 分钟，抬头远眺 20 英尺（约 6 米）外至少 20 秒。' },
        { q: '收到快递后，哪种处理外包装的方式更环保？', options: ['直接丢进垃圾桶', '尽量分类回收或重复利用', '就地焚烧', '丢进厨余垃圾'], answer: 1, explain: '纸箱、填充物等尽量分类回收或重复利用，能减少资源浪费。' },
        { q: '陌生人要求你共享屏幕或提供短信验证码时，正确做法是？', options: ['马上照做', '立即拒绝并通过官方渠道核实', '发到群里问问', '先给验证码再考虑'], answer: 1, explain: '验证码相当于账户钥匙，任何时候都不要提供给陌生人，遇到可疑情况通过官方渠道核实。' },
        { q: '家用电器着火时，首先应该怎么做？', options: ['直接泼水', '先切断电源，再用干粉灭火器', '用手拍打', '打开所有窗户让空气流通'], answer: 1, explain: '电器着火应先切断电源，再用干粉或二氧化碳灭火器；未断电前不要泼水。' }
      ]
    }
  ];

  var TIME_LIMIT = 15;
  var STORAGE_KEY = 'qh_quiz_best_v1';
  var state = {
    packId: 'brand',
    phase: 'start',
    index: 0,
    score: 0,
    answers: [],
    answered: false,
    deadline: 0,
    timerId: null,
    remaining: TIME_LIMIT
  };

  var best = {};
  try { best = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}; } catch (e) { best = {}; }
  function saveBest() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(best)); } catch (e) {}
  }
  function pack() {
    for (var i = 0; i < PACKS.length; i++) if (PACKS[i].id === state.packId) return PACKS[i];
    return PACKS[0];
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function clearTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  /* ---------- 开始页 ---------- */
  function renderStart() {
    clearTimer();
    state.phase = 'start';
    var p = pack();
    var bestScore = best[state.packId] || 0;
    var html = '' +
      '<div class="quiz-start">' +
        '<div class="quiz-emoji">' + p.emoji + '</div>' +
        '<span class="eyebrow" style="margin-bottom:0">答题挑战</span>' +
        '<h2>' + escapeHtml(p.name) + '</h2>' +
        '<p>' + escapeHtml(p.desc) + '</p>' +
        '<div class="quiz-pack-row" role="group" aria-label="选择题库">' +
          PACKS.map(function (x) {
            return '<button type="button" class="preset-btn' + (x.id === state.packId ? ' active' : '') + '" data-pack="' + x.id + '">' + x.emoji + ' ' + escapeHtml(x.name.split(' · ')[0]) + '</button>';
          }).join('') +
        '</div>' +
        '<p class="small muted" style="margin-top:4px">共 ' + p.questions.length + ' 题 · 每题 ' + TIME_LIMIT + ' 秒 · 答对得 10 分 + 最高 5 分速度奖励' + (bestScore ? ' · 本机最高 ' + bestScore + ' 分' : '') + '</p>' +
        '<button type="button" class="btn btn-primary btn-lg" id="quizStartBtn" style="margin-top:10px">开始答题 →</button>' +
      '</div>';
    root.innerHTML = html;
    root.querySelectorAll('[data-pack]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.packId = b.getAttribute('data-pack');
        renderStart();
      });
    });
    document.getElementById('quizStartBtn').addEventListener('click', startQuiz);
  }

  function startQuiz() {
    clearTimer();
    state.phase = 'question';
    state.index = 0;
    state.score = 0;
    state.answers = [];
    renderQuestion();
  }

  /* ---------- 题目页 ---------- */
  function renderQuestion() {
    clearTimer();
    state.answered = false;
    state.remaining = TIME_LIMIT;
    var p = pack();
    var q = p.questions[state.index];
    var total = p.questions.length;
    var html = '' +
      '<div class="quiz-topline">' +
        '<span>第 <b>' + (state.index + 1) + '</b> / ' + total + ' 题</span>' +
        '<span>得分 <b id="qScore">' + state.score + '</b></span>' +
        '<span id="qTimer">' + TIME_LIMIT + 's</span>' +
      '</div>' +
      '<div class="quiz-progress"><i style="width:' + (state.index / total * 100) + '%"></i></div>' +
      '<div class="quiz-timer"><i id="timerBar"></i></div>' +
      '<div class="quiz-question">' + escapeHtml(q.q) + '</div>' +
      '<div class="quiz-options" id="quizOptions">' +
        q.options.map(function (opt, i) {
          return '<button type="button" class="quiz-option" data-opt="' + i + '"><span class="opt-key">' + 'ABCD'[i] + '</span><span>' + escapeHtml(opt) + '</span></button>';
        }).join('') +
      '</div>' +
      '<div id="feedbackWrap"></div>';
    root.innerHTML = html;
    root.querySelectorAll('.quiz-option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        answerQuestion(parseInt(btn.getAttribute('data-opt'), 10), false);
      });
    });
    startTimer();
  }

  function startTimer() {
    clearTimer();
    state.deadline = Date.now() + TIME_LIMIT * 1000;
    var bar = document.getElementById('timerBar');
    var label = document.getElementById('qTimer');
    function tick() {
      var remain = Math.max(0, state.deadline - Date.now());
      state.remaining = remain / 1000;
      if (bar) bar.style.width = (remain / (TIME_LIMIT * 1000) * 100) + '%';
      if (label) label.textContent = Math.ceil(remain / 1000) + 's';
      if (remain <= 0) {
        clearTimer();
        answerQuestion(null, true);
      }
    }
    tick();
    state.timerId = setInterval(tick, 100);
  }

  function answerQuestion(selected, timedOut) {
    if (state.answered) return;
    state.answered = true;
    clearTimer();
    var p = pack();
    var q = p.questions[state.index];
    var remain = timedOut ? 0 : Math.max(0, (state.deadline - Date.now()) / 1000);
    var correct = !timedOut && selected === q.answer;
    var gained = correct ? 10 + Math.round(5 * Math.min(1, remain / TIME_LIMIT)) : 0;
    state.score += gained;
    state.answers.push({ q: q, selected: selected, correct: correct, gained: gained });

    var scoreEl = document.getElementById('qScore');
    if (scoreEl) scoreEl.textContent = state.score;
    var timerLabel = document.getElementById('qTimer');
    if (timerLabel) timerLabel.textContent = timedOut ? '时间到' : Math.ceil(remain) + 's';
    var bar = document.getElementById('timerBar');
    if (bar && timedOut) bar.style.width = '0%';

    root.querySelectorAll('.quiz-option').forEach(function (btn) {
      var idx = parseInt(btn.getAttribute('data-opt'), 10);
      btn.disabled = true;
      if (idx === q.answer) btn.classList.add('correct');
      else if (idx === selected) btn.classList.add('wrong');
      else btn.classList.add('dim');
    });

    var isLast = state.index === p.questions.length - 1;
    var fb = document.getElementById('feedbackWrap');
    var title = correct ? ('✅ 回答正确，+' + gained + ' 分') : (timedOut ? '⏰ 时间到，本题未得分' : '❌ 回答错误');
    fb.innerHTML = '' +
      '<div class="quiz-feedback' + (correct ? '' : ' bad') + '">' +
        '<b>' + title + '</b><br>' +
        '正确答案：' + 'ABCD'[q.answer] + '. ' + escapeHtml(q.options[q.answer]) + '<br>' +
        escapeHtml(q.explain) +
      '</div>' +
      '<div class="quiz-next-row"><button type="button" class="btn btn-primary" id="quizNextBtn">' + (isLast ? '查看成绩 →' : '下一题 →') + '</button></div>';
    document.getElementById('quizNextBtn').addEventListener('click', function () {
      if (isLast) finishQuiz();
      else { state.index += 1; renderQuestion(); }
    });
  }

  /* ---------- 结果页 ---------- */
  function finishQuiz() {
    clearTimer();
    state.phase = 'result';
    var p = pack();
    var total = p.questions.length;
    var correctCount = state.answers.filter(function (a) { return a.correct; }).length;
    var rank = state.score >= 100 ? '品牌答人' : state.score >= 80 ? '知识达人' : state.score >= 60 ? '继续加油' : '再战一局';
    if (!best[state.packId] || state.score > best[state.packId]) {
      best[state.packId] = state.score;
      saveBest();
    }
    var review = state.answers.map(function (a, i) {
      var ok = a.correct;
      return '<div class="' + (ok ? 'ok' : 'bad') + '"><span>' + (ok ? '✓' : '✗') + '</span><span>' + (i + 1) + '. ' + escapeHtml(a.q.q) + (ok ? '' : '（正确答案：' + escapeHtml(a.q.options[a.q.answer]) + '）') + '</span></div>';
    }).join('');
    var shareText = '我在「' + p.name + '」答对 ' + correctCount + '/' + total + ' 题，得分 ' + state.score + '，称号「' + rank + '」。来挑战一下：' + location.href;
    root.innerHTML = '' +
      '<div class="quiz-result">' +
        '<div class="res-badge">' + state.score + '</div>' +
        '<h2>' + escapeHtml(p.name) + '</h2>' +
        '<div class="res-title">' + rank + ' · 答对 ' + correctCount + ' / ' + total + ' 题</div>' +
        '<p>' + (state.score >= 100 ? '又快又准，这套题对你来说没什么难度。' : state.score >= 80 ? '表现不错，再快一点就能冲上满分档。' : state.score >= 60 ? '基础不错，看看错题再挑战一次。' : '先看看解析，再来一局会更好。') + '</p>' +
        '<div class="quiz-review">' + review + '</div>' +
        '<div class="demo-actions" style="justify-content:center">' +
          '<button type="button" class="btn btn-primary btn-sm" id="quizRetryBtn">再来一局</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="quizChangeBtn">换个题库</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" id="quizShareBtn">复制成绩</button>' +
        '</div>' +
      '</div>';
    document.getElementById('quizRetryBtn').addEventListener('click', startQuiz);
    document.getElementById('quizChangeBtn').addEventListener('click', renderStart);
    document.getElementById('quizShareBtn').addEventListener('click', function () {
      window.QH && window.QH.copyText(shareText, '成绩文案已复制');
    });
  }

  renderStart();
})();
