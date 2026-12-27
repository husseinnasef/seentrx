/* Seentrx: make in-page links actually drive their slideshow */
(function () {
  function items() { return [].slice.call(document.querySelectorAll('.jsItem')); }
  function current() {
    var its = items();
    for (var i = 0; i < its.length; i++) if (its[i].classList.contains('enabled')) return i;
    return 0;
  }
  function goTo(target) {
    var steps = target - current();
    if (!steps) return;
    var dir = steps > 0 ? 1 : -1, n = Math.abs(steps), i = 0;
    (function step() {
      if (i++ >= n) return;
      var btn = document.querySelector(dir > 0 ? '.jsNext' : '.jsPrevious');
      if (btn) { btn.click(); }
      else {
        var view = document.querySelector('.jsHomeSlideshowV2--view') || document;
        view.dispatchEvent(new WheelEvent('wheel', { deltaY: 400 * dir, bubbles: true, cancelable: true }));
      }
      setTimeout(step, 820);
    })();
  }
  document.addEventListener('click', function (e) {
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
