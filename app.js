/* Seentrx — behaviour layer reproducing the reference's interactions */
(function () {
  var doc = document, root = doc.documentElement;
  var view = doc.querySelector('.jsHomeSlideshowV2--view');
  if (!view) return;
  var items = [].slice.call(view.querySelectorAll('.jsItem'));
  var col = view.querySelector('.jsCollection');
  var filler = view.querySelector('.jsFiller--transition');
  var prevBtn = view.querySelector('.jsPrevious');
  var nextBtn = view.querySelector('.jsNext');
  var anchors = [].slice.call(view.querySelectorAll('.jsAnchor'));
  var TOTAL = items.length - 1;
  var cur = 0, old = 0, moving = false, dir = 1, wheelLock = 0;

  function mode(i) { return items[i].getAttribute('data-type'); }

  function apply() {
    items.forEach(function (el, i) {
      el.style.zIndex = i === cur ? 1 : 0;
      el.classList.toggle('enabled', i === cur);
      el.classList.toggle('disabled', i !== cur);
    });
    var m = mode(cur);
    if (nextBtn) { nextBtn.classList.toggle('for--video', m === 'video');
      nextBtn.classList.toggle('for--project', m === 'project');
      nextBtn.classList.toggle('for--manifesto', m === 'manifesto');
      nextBtn.classList.toggle('for--prez', m === 'prez');
      nextBtn.classList.toggle('for--footer', m === 'footer'); }
    if (prevBtn) { prevBtn.classList.toggle('for--prez', m === 'prez'); }
    anchors.forEach(function (a, i) { a.classList.toggle('is--active', i === cur); });
    var foot = items[cur].querySelector('.jsFooter');
    if (foot) { foot.classList.add('is--shown'); }
    var v = items[cur].querySelector('.jsVideoLoop');
    if (v) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }

  function skew(direction) {
    if (!filler) return Promise.resolve();
    var from = direction > 0 ? '100%' : '-100%';
    var skewDeg = direction > 0 ? '15deg' : '-15deg';
    filler.style.zIndex = 5;
    var a = filler.animate([
      { transform: 'translateY(' + from + ') skewY(' + skewDeg + ')' },
      { transform: 'translateY(0) skewY(' + skewDeg + ')', offset: 0.999 },
      { transform: 'translateY(0) skewY(0deg)' }
    ], { duration: 700, easing: 'cubic-bezier(0.645,0.045,0.355,1)', fill: 'both' });
    return a.finished.then(function () { a.cancel(); filler.style.zIndex = 0; });
  }

  function goTo(n) {
    if (moving || n === cur) return;
    moving = true;
    old = cur; cur = n; dir = n > old ? 1 : -1;
    var incoming = items[cur];
    var content = incoming.querySelector('.content');
    if (content) content.classList.remove('is--animated');
    skew(dir).then(function () {
      items[old].style.zIndex = 2;
      incoming.style.zIndex = 3;
      incoming.classList.remove('disabled');
      incoming.classList.add('enabled');
      apply();
      setTimeout(function () { moving = false; }, 120);
    });
  }
  function next() { goTo(cur >= TOTAL ? 0 : cur + 1); }
  function prev() { goTo(cur <= 0 ? TOTAL : cur - 1); }

  if (nextBtn) nextBtn.addEventListener('click', next);
  if (prevBtn) prevBtn.addEventListener('click', prev);
  anchors.forEach(function (a, i) { a.addEventListener('click', function () { goTo(i); }); });

  window.addEventListener('wheel', function (e) {
    var now = Date.now();
    if (moving || now < wheelLock || Math.abs(e.deltaY) < 8) return;
    wheelLock = now + 850;
    if (e.deltaY > 0) next(); else prev();
  }, { passive: true });

  window.addEventListener('keydown', function (e) {
    if (['ArrowDown', 'PageDown', ' '].indexOf(e.key) > -1) { e.preventDefault(); next(); }
    if (['ArrowUp', 'PageUp'].indexOf(e.key) > -1) { e.preventDefault(); prev(); }
  });

  var ty = null;
  window.addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', function (e) {
    if (ty === null) return;
    var d = ty - e.changedTouches[0].clientY;
    if (Math.abs(d) > 45) { if (d > 0) next(); else prev(); }
    ty = null;
  }, { passive: true });

  /* menu */
  var nav = doc.getElementById('jsView--mainnav');
  var trigger = doc.querySelector('.jsMainnav--trigger');
  var closeBtn = doc.querySelector('.jsCloseContact');
  function openNav() { if (!nav) return; root.classList.add('mainnav--isOpened'); root.classList.remove('mainnav--isLeaving'); nav.classList.add('is--active'); }
  function closeNav() {
    if (!nav) return;
    nav.classList.remove('is--active');
    root.classList.remove('mainnav--isOpened');
    root.classList.add('mainnav--isLeaving');
    setTimeout(function () { root.classList.remove('mainnav--isLeaving'); }, 600);
  }
  if (trigger) trigger.addEventListener('click', function () { nav.classList.contains('is--active') ? closeNav() : openNav(); });
  if (closeBtn) closeBtn.addEventListener('click', closeNav);
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
  [].slice.call(doc.querySelectorAll('.primary-nav__menu a')).forEach(function (a) {
    a.addEventListener('click', function () { closeNav(); });
  });

  /* contact drawer */
  var drawer = doc.querySelector('.contact-header');
  var contactBtns = [].slice.call(doc.querySelectorAll('.contact-header ~ * .btn, .ui .contact-header .btn'));
  var openers = [].slice.call(doc.querySelectorAll('a[href="#panel-8"], .jsOpenContact'));
  function openDrawer(){ if(drawer){ drawer.classList.add('is--open'); } }
  function closeDrawer(){ if(drawer){ drawer.classList.remove('is--open'); } }
  if (drawer) {
    var cb = drawer.querySelector('.jsCloseContact');
    if (cb) cb.addEventListener('click', closeDrawer);
    [].slice.call(doc.querySelectorAll('.ui .btn, .contact-header')).forEach(function(){});
    doc.querySelectorAll('button.btn, a.btn').forEach(function(b){
      if (/#panel-8/.test(b.getAttribute('href')||'')) b.addEventListener('click', function(e){ e.preventDefault(); openDrawer(); });
    });
  }
  /* loader */
  var loader = doc.getElementById('jsLauncher--view');
  apply();
  if (loader) {
    setTimeout(function () {
      loader.style.transition = 'opacity .6s ease';
      loader.style.opacity = '0';
      setTimeout(function () { loader.style.display = 'none'; }, 620);
    }, 700);
  }
})();


/* hero video: source per viewport + sound toggle */
function initVideos() {
  var mobile = window.matchMedia('(max-width: 768px)').matches;
  document.querySelectorAll('.jsVideoLoop').forEach(function (v) {
    if (v.querySelector('source')) return;
    var src = (mobile && v.getAttribute('data-videomobile')) ? v.getAttribute('data-videomobile') : v.getAttribute('data-video');
    if (!src) return;
    var s = document.createElement('source');
    s.src = src; s.type = 'video/mp4'; v.appendChild(s); v.load();
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    var btn = v.parentElement.querySelector('.jsVideo--sound');
    if (btn) {
      btn.addEventListener('click', function () {
        v.muted = !v.muted;
        btn.classList.toggle('is--disabled', v.muted);
        btn.querySelector('span').textContent = v.muted ? 'SOUND OFF' : 'SOUND ON';
        if (!v.muted) { var q = v.play(); if (q && q.catch) q.catch(function () {}); }
      });
    }
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initVideos);
else initVideos();
