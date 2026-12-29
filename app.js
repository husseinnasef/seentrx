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
  var counters = document.querySelectorAll('[data-count]');
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var orig = (el.textContent || '').trim();
    var pad = orig.charAt(0) === '0' ? orig.length : 0;
    var start = performance.now(), dur = 1400;
    function step(t) {
      var p = Math.min(1, (t - start) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      var v = Math.round(target * e);
      var s = v.toLocaleString('en-US');
      if (pad > 1) { while (s.length < pad) { s = '0' + s; } }
      el.textContent = s + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  if (!fine) return;

  /* cursor + glow */
  var dot = document.createElement('div'); dot.className = 'cur';
  var ring = document.createElement('div'); ring.className = 'cur--ring';
  var glow = document.createElement('div'); glow.className = 'glow';
  document.body.appendChild(glow); document.body.appendChild(ring); document.body.appendChild(dot);
  var mx = window.innerWidth / 2, my = window.innerHeight / 2, rx = mx, ry = my, gx = mx, gy = my;
  window.addEventListener('pointermove', function (e) {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0) translate(-50%,-50%)';
  }, { passive: true });
  (function loop() {
    rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
    gx += (mx - gx) * 0.06; gy += (my - gy) * 0.06;
    ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0) translate(-50%,-50%)';
    glow.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0) translate(-50%,-50%)';
    requestAnimationFrame(loop);
  })();
  document.addEventListener('pointerover', function (e) {
    var t = e.target.closest('a,button');
    dot.classList.toggle('is-link', !!t);
  });

  /* headline words move away from the pointer and warm up */
  var words = [].slice.call(document.querySelectorAll('.hero__title .w'));
  if (words.length) {
    window.addEventListener('pointermove', function (e) {
      words.forEach(function (w) {
        var r = w.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = cx - e.clientX, dy = cy - e.clientY;
        var d = Math.sqrt(dx * dx + dy * dy);
        var reach = 150;
        if (d < reach) {
          var f = (1 - d / reach);
          w.style.transform = 'translate(' + (-dx * f * 0.16).toFixed(1) + 'px,' + (-dy * f * 0.22).toFixed(1) + 'px)';
          w.classList.add('is-hot');
        } else {
          w.style.transform = '';
          w.classList.remove('is-hot');
        }
      });
    }, { passive: true });
  }
})();
