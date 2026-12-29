(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- theme ---------- */
  var theme = new URLSearchParams(location.search).get('theme') || store.get('sx-theme') || 'light';
  root.setAttribute('data-theme', theme);
  var themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', theme);
    store.set('sx-theme', theme);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', theme === 'dark' ? '#F0F0F0' : '#101010');
  });

  /* ---------- split headline into words ---------- */
  function split(el) {
    if (!el.hasAttribute('data-split')) return;
    var text = el.getAttribute('data-text') || el.textContent;
    el.setAttribute('data-text', text);
    if (document.documentElement.getAttribute('lang') === 'ar') {
      el.innerHTML = text.replace(/(\s*)(\S+)(\s*)$/, '$1<span class="w accent">$2</span>$3');
      return;
    }
    var words = text.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w' + (i === words.length - 1 ? ' accent' : '');
      s.style.setProperty('--i', i);
      s.textContent = w;
      el.appendChild(s);
      el.appendChild(document.createTextNode(' '));
    });
  }

  /* ---------- language ---------- */
  var dict = window.SX || { en: {}, ar: {} };
  var lang = new URLSearchParams(location.search).get('lang') || store.get('sx-lang') || 'en';

  function apply(l) {
    var d = dict[l] || dict.en;
    root.setAttribute('lang', l);
    root.setAttribute('dir', 'ltr');
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = d[el.getAttribute('data-i18n')];
      if (typeof v === 'string') {
        if (el.hasAttribute('data-split')) el.setAttribute('data-text', v);
        el.textContent = v;
      }
    });
    document.querySelectorAll('[data-en][data-ar]').forEach(function (el) {
      var v = el.getAttribute('data-' + l);
      if (v) el.textContent = v;
    });
    document.querySelectorAll('[data-split]').forEach(split);
    document.querySelectorAll('a[href="#work"][data-i18n="nav.work"]').forEach(function (a) { a.setAttribute('href', '#work'); });
    var lb = document.getElementById('langBtn');
    if (lb) lb.textContent = l === 'ar' ? 'EN' : 'ع';
    var title = l === 'ar' ? 'سينتركس — شوف اللي جاي' : "Seentrx — See What's Next";
    document.title = title;
  }

  apply(lang);
  var langBtn = document.getElementById('langBtn');
  if (langBtn) langBtn.addEventListener('click', function () {
    lang = lang === 'ar' ? 'en' : 'ar';
    store.set('sx-lang', lang);
    apply(lang);
  });

  /* ---------- drawer ---------- */
  var drawer = document.getElementById('drawer');
  var burger = document.getElementById('burger');
  var closeDrawer = document.getElementById('closeDrawer');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.setAttribute('data-open', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setDrawer(true); });
  if (closeDrawer) closeDrawer.addEventListener('click', function () { setDrawer(false); });
  if (drawer) drawer.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrawer(false); });

  /* ---------- reveal ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.setAttribute('data-in', 'true'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(el); });
  } else {
    items.forEach(function (el) { el.setAttribute('data-in', 'true'); });
  }
  setTimeout(function () {
    document.querySelectorAll('.reveal:not([data-in="true"])').forEach(function (el) { el.setAttribute('data-in', 'true'); });
  }, 2600);

  /* ---------- services accordion + stage ---------- */
  var svcItems = Array.prototype.slice.call(document.querySelectorAll('.svc__item'));
  var stageImgs = Array.prototype.slice.call(document.querySelectorAll('.svc__stage img'));
  function openSvc(i) {
    svcItems.forEach(function (it, j) { it.setAttribute('data-open', j === i ? 'true' : 'false'); });
    stageImgs.forEach(function (im, j) { im.setAttribute('data-active', j === i ? 'true' : 'false'); });
  }
  svcItems.forEach(function (it, i) {
    var btn = it.querySelector('.svc__btn');
    if (btn) btn.addEventListener('click', function () {
      if (it.getAttribute('data-open') === 'true') { it.setAttribute('data-open', 'false'); return; }
      openSvc(i);
    });
    if (it.getAttribute('data-open') === 'true') openSvc(i);
  });

  /* ---------- header on scroll ---------- */
  var header = document.querySelector('.header');
  var last = 0;
  window.addEventListener('scroll', function () {
    var y = window.scrollY || 0;
    if (!header) return;
    header.style.transform = (y > 120 && y > last) ? 'translateY(-120%)' : 'translateY(0)';
    header.style.transition = 'transform .5s cubic-bezier(.22,.61,.36,1)';
    last = y;
  }, { passive: true });

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
/* ============ v3: motion layer ============ */
(function () {
    var root = document.documentElement;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = window.matchMedia('(pointer: fine)').matches;
    if (!root.classList.contains('js')) root.classList.add('js');
    if (reduce) return;

    /* stagger children of a revealed block */
    document.querySelectorAll('.reveal').forEach(function (el, i) {
          if (!el.style.transitionDelay) el.style.transitionDelay = (i % 5) * 70 + 'ms';
    });

    /* fill markers */
    var fills = document.querySelectorAll('[data-fill], .mask');
    if ('IntersectionObserver' in window && fills.length) {
          var fio = new IntersectionObserver(function (es) {
                  es.forEach(function (e) { if (e.isIntersecting) { e.target.setAttribute('data-in', 'true'); fio.unobserve(e.target); } });
          }, { threshold: 0.25 });
          fills.forEach(function (el) { fio.observe(el); });
    }

    /* counters */
    var count
