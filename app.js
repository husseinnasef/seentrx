/* Seentrx — page behaviour. No libraries. Everything stops when it is off-screen. */
(function () {
  var html = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- language ---------- */
  var dict = window.SX_I18N || { en: {}, ar: {} };
  var current = store.get('sx-lang') || 'en';

  function applyLang(lang) {
    current = lang === 'ar' ? 'ar' : 'en';
    html.lang = current;
    html.dir = current === 'ar' ? 'rtl' : 'ltr';
    var map = dict[current] || {};
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = map[el.getAttribute('data-i18n')];
      if (typeof v === 'string') el.textContent = v;
    });
    var btn = document.getElementById('langBtn');
    if (btn) btn.textContent = current === 'ar' ? 'EN' : 'ع';
    var btnM = document.getElementById('langBtnM');
    if (btnM) btnM.textContent = current === 'ar' ? 'English' : 'العربية';
    document.title = current === 'ar'
      ? 'سينتريكس — وكالة إبداعية: مواقع وهوية وموشن'
      : 'Seentrx — Creative Agency: websites, identity, motion';
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', current === 'ar'
      ? 'سينتريكس وكالة إبداعية في الإسكندرية بتعمل مواقع وهوية وموشن ومحتوى سوشيال.'
      : 'Seentrx is a creative agency in Alexandria building websites, brand identities, motion and social content.');
    store.set('sx-lang', current);
    splitWords();
  }

  function bindLang(id) {
    var b = document.getElementById(id);
    if (b) b.addEventListener('click', function () { applyLang(current === 'ar' ? 'en' : 'ar'); });
  }

  /* ---------- theme ---------- */
  function applyTheme(t) {
    html.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
    store.set('sx-theme', t);
    var btn = document.getElementById('themeBtn');
    if (btn) btn.textContent = t === 'dark' ? '☀' : '◐';
  }
  function initTheme() {
    var saved = store.get('sx-theme');
    if (saved) return applyTheme(saved);
    var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(dark ? 'dark' : 'light');
  }

  /* ---------- hero headline: split into words, light them on scroll ---------- */
  var litWords = [];
  function splitWords() {
    litWords = [];
    document.querySelectorAll('[data-split]').forEach(function (el) {
      // Arabic is not split into word spans: bidi reorders separate inline-blocks and scrambles the line
      if (current === 'ar') { el.classList.remove('is-split'); el.dataset.splitDone = ''; return; }
      if (el.dataset.splitDone === current) return;
      var accent = parseInt(el.getAttribute('data-accent') || '0', 10);
      var words = (el.textContent || '').trim().split(/\s+/);
      el.textContent = '';
      words.forEach(function (w, i) {
        var sp = document.createElement('span');
        sp.className = 'w' + (accent && i >= words.length - accent ? ' accent' : '');
        sp.style.setProperty('--i', i);
        sp.textContent = w;
        el.appendChild(sp);
        if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      });
      el.dataset.splitDone = current;
      el.classList.add('is-split');
    });
  }
  function onScroll() {}

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.dataset.in = 'true'; });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.dataset.in = 'true'; io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- services accordion + stage ---------- */
  function initAccordion() {
    var list = document.getElementById('svcList');
    if (!list) return;
    var items = [].slice.call(list.querySelectorAll('.svc__item'));
    var stageImgs = [].slice.call(document.querySelectorAll('.svc__stage img'));
    function open(item, i) {
      items.forEach(function (it) { it.dataset.open = it === item ? 'true' : 'false'; });
      stageImgs.forEach(function (img, j) { img.dataset.active = j === i ? 'true' : 'false'; });
    }
    items.forEach(function (item, i) {
      var btn = item.querySelector('.svc__btn');
      if (!btn) return;
      btn.addEventListener('click', function () {
        open(item.dataset.open === 'true' ? null : item, i);
      });
      btn.addEventListener('mouseenter', function () {
        if (window.matchMedia('(hover:hover)').matches) open(item, i);
      });
    });
    open(items[0], 0);
  }

  /* ---------- hero video: only load and play while visible ---------- */
  function initVideo() {
    var v = document.getElementById('heroVideo');
    if (!v) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function play() {
      if (reduce) return;
      if (!v.src) v.src = v.dataset.src || v.getAttribute('src');
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    if (!('IntersectionObserver' in window)) { play(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.isIntersecting ? play() : v.pause(); });
    }, { threshold: 0.15 });
    io.observe(v);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) v.pause(); else play();
    });
  }

  /* ---------- drawer ---------- */
  function initDrawer() {
    var d = document.getElementById('drawer');
    var open = document.getElementById('burger');
    var close = document.getElementById('drawerClose');
    if (!d || !open) return;
    function set(v) {
      d.dataset.open = v ? 'true' : 'false';
      open.setAttribute('aria-expanded', v ? 'true' : 'false');
      document.body.style.overflow = v ? 'hidden' : '';
    }
    open.addEventListener('click', function () { set(true); });
    if (close) close.addEventListener('click', function () { set(false); });
    d.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  /* ---------- boot ---------- */
  initTheme();
  applyLang(current);
  initReveal();
  initAccordion();
  initVideo();
  initDrawer();
  bindLang('langBtn');
  bindLang('langBtnM');
  var tb = document.getElementById('themeBtn');
  if (tb) tb.addEventListener('click', function () {
    applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
