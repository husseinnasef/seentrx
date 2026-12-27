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

/* ---- three-bar menu icon ---- */
(function(){
  function build(){
    var btn=document.querySelector('.jsMainnav--trigger')||document.querySelector('.btn-menu');
    if(!btn||btn.querySelector('.sx-burger'))return;
    var b=document.createElement('span');
    b.className='sx-burger';
    b.innerHTML='<i></i><i></i><i></i>';
    var kids=[].slice.call(btn.children).filter(function(e){return !e.classList.contains('sx-burger');});
    kids.forEach(function(k){k.setAttribute('data-sx-burger','1');});
    btn.appendChild(b);
    var nav=document.querySelector('.primary-nav__menu')||document.querySelector('.main-nav')||document.querySelector('nav');
    var sync=function(){
      var open=nav?/(^|\s)is--active(\s|$)/.test(nav.className):btn.classList.contains('is--active');
      b.classList.toggle('is-open',open);
    };
    if(nav){new MutationObserver(sync).observe(nav,{attributes:true,attributeFilter:['class']});}
    else{btn.addEventListener('click',function(){setTimeout(sync,60);});}
    document.addEventListener('click',function(){setTimeout(sync,120);},true);
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
  setTimeout(build,1200);
})();
