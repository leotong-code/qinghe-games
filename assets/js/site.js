/* 青禾互动 · 站点公共脚本 */
(function () {
  'use strict';

  // 移动端导航
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('siteNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 滚动出现
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('in'); });
    }
  }

  // 年份
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Toast
  var toastEl = null;
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  function copyText(text, okMsg) {
    var done = function () { toast(okMsg || '已复制，可直接粘贴发送'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('复制失败，请手动选择文本'); }
      document.body.removeChild(ta);
    }
  }

  // 复制按钮：data-copy="元素选择器" 或 data-copy-text="文本"
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    var sel = btn.getAttribute('data-copy');
    var text = btn.getAttribute('data-copy-text') || '';
    if (sel) {
      var src = document.querySelector(sel);
      if (src) text = src.value !== undefined ? src.value : src.innerText;
    }
    if (text) copyText(text, btn.getAttribute('data-copy-msg') || undefined);
  });

  window.QH = { toast: toast, copyText: copyText };


  // Demo 筛选：支持“玩法类型 + 适用阶段”组合筛
  var filterRow = document.getElementById('demoFilters');
  var stageRow = document.getElementById('stageFilters');
  var demoGrid = document.getElementById('demoGrid');
  if (demoGrid && (filterRow || stageRow)) {
    var fType = 'all';
    var fStage = 'all';
    var applyDemoFilters = function () {
      demoGrid.querySelectorAll('.demo-card').forEach(function (card) {
        var cat = card.getAttribute('data-cat') || '';
        var stages = (card.getAttribute('data-stage') || '').split(' ');
        var show = (fType === 'all' || cat === fType) && (fStage === 'all' || stages.indexOf(fStage) !== -1);
        card.hidden = !show;
      });
    };
    if (filterRow) {
      filterRow.addEventListener('click', function (e) {
        var btn = e.target.closest('.filter-btn');
        if (!btn) return;
        fType = btn.getAttribute('data-filter');
        filterRow.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        applyDemoFilters();
      });
    }
    if (stageRow) {
      stageRow.addEventListener('click', function (e) {
        var btn = e.target.closest('.filter-btn');
        if (!btn) return;
        fStage = btn.getAttribute('data-stage');
        stageRow.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        applyDemoFilters();
      });
    }
  }

  // 按 URL hash 高亮导航（可选）
  var path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.site-nav a').forEach(function (a) {
    var href = a.getAttribute('href') || '';
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('active');
  });
})();
