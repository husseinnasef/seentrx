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
    [].slice.call(btn.children).forEach(function(k){k.setAttribute('data-sx-burger','1');});
    btn.appendChild(b);
    var RE=/(^|\s)(is--active|is-active|is-open|nav--open|menu--open|is--visible)(\s|$)/;
    function isOpen(){
      var els=[document.querySelector('.main-nav'),document.querySelector('.primary-nav__menu'),document.querySelector('nav'),document.body,document.documentElement];
      for(var i=0;i<els.length;i++){if(els[i]&&RE.test(els[i].className||''))return true;}
      return false;
    }
    function sync(){b.classList.toggle('is-open',isOpen());}
    new MutationObserver(sync).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['class']});
    document.addEventListener('click',function(){setTimeout(sync,80);},true);
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
  setTimeout(build,1200);
})();

/* ---- mobile contact pill ---- */
(function(){
  function build(){
    if(document.querySelector('.sx-cta'))return;
    var ui=document.querySelector('.ui'); if(!ui)return;
    var a=document.createElement('a');
    a.className='sx-cta';
    a.href='https://wa.me/201023981766';
    a.target='_blank'; a.rel='noopener';
    a.textContent=document.documentElement.className.indexOf('lang-en')>-1?'Talk to us':'كلمنا';
    ui.appendChild(a);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
  setTimeout(build,1200);
})();
