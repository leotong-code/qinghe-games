/* 青禾互动 · 样板间页面交互 */
(function () {
  'use strict';

  // 视频脚本切换
  var scriptTabs = document.querySelectorAll('.script-tab');
  scriptTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var id = tab.getAttribute('data-script');
      scriptTabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
      document.querySelectorAll('.script-panel').forEach(function (p) {
        p.classList.toggle('active', p.id === id);
      });
    });
  });

  // 评价回复切换
  var replyTabs = document.querySelectorAll('.reply-tab');
  replyTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var key = tab.getAttribute('data-reply');
      replyTabs.forEach(function (t) { t.classList.toggle('active', t === tab); });
      document.querySelectorAll('.reply-panel').forEach(function (p) {
        p.classList.toggle('active', p.id === 'reply-' + key);
      });
    });
  });

  // 客服固定脚本演示
  var ANSWERS = {
    hours: '营业时间：每天 10:00—22:00。\n地址：青禾茶铺（样板店）· 街角店（样板地址）。\n附近有停车位，户外座位可以带宠物～',
    reserve: '可以的～可以点首页「预约留座」，选日期、时间和人数；也可以直接发我：日期 + 时间 + 人数 + 手机号后四位，我帮你登记。（样板演示）',
    collect: '集卡有礼：到店消费任意 1 杯得 1 次抽卡机会；5 张卡是柠檬、草莓、蜜桃、椰椰、招牌。\n重复卡可以 1:1 兑换没有的卡，集齐 5 张换招牌果茶免单券。活动到 1 月 20 日～',
    coupon: '第二杯半价券：到店点两杯同款/同价饮品，第二杯半价；和周三会员日活动的叠加规则以门店公示为准。\n你可以在下方「我的」→「我的优惠券」里查看券规则（样板券：不与免单券同享）。',
    complain: '非常抱歉让你等久了 / 饮品做错了。\n麻烦把订单号或付款截图发我一下，我马上帮你重做或处理；也可以留下电话，店长会跟进。高峰期我们会提前备料，减少等待。',
    partner: '谢谢关注～合作 / 加盟 / 企业团购可以留下品牌、城市和联系方式，我们转给负责人。（样板演示，不承诺合作结果）'
  };
  var chatBubbles = document.getElementById('chatBubbles');
  var chatQuestions = document.getElementById('chatQuestions');
  if (chatBubbles && chatQuestions) {
    chatQuestions.addEventListener('click', function (e) {
      var btn = e.target.closest('.chat-q');
      if (!btn) return;
      var key = btn.getAttribute('data-q');
      var answer = ANSWERS[key];
      if (!answer) return;
      var user = document.createElement('div');
      user.className = 'chat-bubble user';
      user.textContent = btn.textContent;
      chatBubbles.appendChild(user);
      var bot = document.createElement('div');
      bot.className = 'chat-bubble bot';
      bot.textContent = answer;
      chatBubbles.appendChild(bot);
      chatBubbles.scrollTop = chatBubbles.scrollHeight;
    });
  }
})();
