/* Seentrx: make in-page links actually drive their slideshow */
(function () {
  function items() { return [].slice.call(document.querySelectorAll('.jsItem')); }
  function current() {
    var its = items();
    for (var i = 0; i < its.length; i++) if (its[i].classList.contains('enabled')) return i;
    return 0;
  }
  function goTo(target) {
    var tries = 0;
    (function attempt() {
      var now = current();
      if (now === target || tries >= 12) return;
      tries++;
      var dir = target > now ? 1 : -1;
      var btn = document.querySelector(dir > 0 ? '.jsNext' : '.jsPrevious');
      if (btn) btn.click();
      setTimeout(attempt, 850);
    })();
  }
  document.addEventListener('click', function (e) {
    var l = e.target && e.target.closest ? e.target.closest('a[data-lang]') : null;
    if (l) { e.preventDefault(); e.stopPropagation(); window.location.href = l.getAttribute('href'); return; }
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#panel-"]') : null;
    if (!a) return;
    var m = (a.getAttribute('href') || '').match(/#panel-(\d+)/);
    if (!m) return;
    e.preventDefault(); e.stopPropagation();
    var nav = document.querySelector('.main-nav');
    if (nav && nav.classList.contains('is--active')) {
      var t = document.querySelector('.jsMainnav--trigger');
      if (t) t.click();
      setTimeout(function () { goTo(parseInt(m[1], 10)); }, 700);
      return;
    }
    goTo(parseInt(m[1], 10));
  }, true);
})();
