(function(){
  var d=document, w=window, rm=w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hd=d.querySelector('.hd'), prog=d.querySelector('.progress');
  function onScroll(){
    var y=w.scrollY||0, h=d.documentElement.scrollHeight-w.innerHeight;
    if(hd) hd.classList.toggle('solid', y>24);
    if(prog) prog.style.transform='scaleX('+(h>0?Math.min(y/h,1):0)+')';
  }
  w.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  // mobile menu
  var burger=d.querySelector('.burger');
  if(burger){
    burger.addEventListener('click',function(){
      var open=d.body.classList.toggle('menu');
      burger.setAttribute('aria-expanded',open?'true':'false');
      d.documentElement.style.overflow=open?'hidden':'';
    });
    d.querySelectorAll('.mnav a').forEach(function(a){a.addEventListener('click',function(){
      d.body.classList.remove('menu'); burger.setAttribute('aria-expanded','false'); d.documentElement.style.overflow='';
    });});
  }

  // hero ready
  var hero=d.querySelector('.hero');
  if(hero) requestAnimationFrame(function(){ setTimeout(function(){ hero.classList.add('ready'); }, 80); });

  // reveals
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
  },{rootMargin:'0px 0px -8% 0px',threshold:.08});
  d.querySelectorAll('.rv,.card,.feat').forEach(function(el,i){
    if(el.classList.contains('card')||el.classList.contains('feat')) el.style.transitionDelay=(i%4)*40+'ms';
    io.observe(el);
  });

  // filters
  var chips=d.querySelectorAll('.chip'), cards=d.querySelectorAll('.card,.feat');
  chips.forEach(function(c){
    c.addEventListener('click',function(){
      chips.forEach(function(x){x.setAttribute('aria-pressed', x===c?'true':'false');});
      var f=c.getAttribute('data-f');
      cards.forEach(function(k){
        var show = f==='all' || k.getAttribute('data-tag')===f;
        k.hidden=!show;
        if(show){ k.classList.remove('in'); requestAnimationFrame(function(){ k.classList.add('in'); }); }
      });
    });
  });

  // case overlay
  var caseEl=d.querySelector('.case'), caseBody=caseEl?caseEl.querySelector('.case-body'):null;
  function openCase(card){
    if(!caseEl) return;
    var t=card.getAttribute('data-title'), k=card.getAttribute('data-kind'),
        p=card.getAttribute('data-desc'), u=card.getAttribute('data-url'),
        dn=card.getAttribute('data-desktop'), mn=card.getAttribute('data-mobile'),
        lbl=card.getAttribute('data-open-label')||'Open the site';
    caseBody.innerHTML='<h3>'+t+'</h3><div class="sub">'+k+'</div><p>'+p+'</p>'+
      '<div class="case-imgs"><img src="'+dn+'" alt="'+t+'" loading="lazy"><img src="'+mn+'" alt="'+t+'" loading="lazy"></div>'+
      '<div class="case-acts"><a class="btn" href="'+u+'" target="_blank" rel="noopener">'+lbl+' <span class="ar">↗</span></a></div>';
    caseEl.classList.add('open'); caseEl.setAttribute('aria-hidden','false');
    d.documentElement.style.overflow='hidden';
  }
  function closeCase(){
    if(!caseEl) return;
    caseEl.classList.remove('open'); caseEl.setAttribute('aria-hidden','true');
    d.documentElement.style.overflow='';
  }
  cards.forEach(function(c){
    c.addEventListener('click',function(ev){ ev.preventDefault(); openCase(c); });
    c.addEventListener('keydown',function(ev){ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); openCase(c);} });
  });
  if(caseEl){
    caseEl.addEventListener('click',function(ev){ if(ev.target===caseEl) closeCase(); });
    var cb=caseEl.querySelector('.case-close button'); if(cb) cb.addEventListener('click',closeCase);
    d.addEventListener('keydown',function(ev){ if(ev.key==='Escape') closeCase(); });
  }

  // pupil tracking + glow follow
  if(!rm && w.matchMedia('(hover:hover)').matches){
    var hero=d.querySelector('.hero');
    var glows=d.querySelectorAll('.hero .glow');
    var pupils=d.querySelectorAll('.pupil');
    var tx=0,ty=0,cx=0,cy=0;
    w.addEventListener('pointermove',function(e){
      tx=(e.clientX/w.innerWidth-.5)*2; ty=(e.clientY/w.innerHeight-.5)*2;
      if(hero){
        var r=hero.getBoundingClientRect();
        hero.style.setProperty('--gx', ((e.clientX-r.left)/r.width*100).toFixed(2)+'%');
        hero.style.setProperty('--gy', ((e.clientY-r.top)/r.height*100).toFixed(2)+'%');
      }
    },{passive:true});
    (function loop(){
      cx+=(tx-cx)*.08; cy+=(ty-cy)*.08;
      pupils.forEach(function(p){
        p.style.transform='translate('+(cx*7).toFixed(2)+'px,'+(cy*6).toFixed(2)+'px)';
      });
      requestAnimationFrame(loop);
    })();
  }


  // hero reel (interactive)
  (function(){
    var hero=d.querySelector('[data-reel]'); if(!hero) return;
    var base=[].slice.call(hero.querySelectorAll('.rl-base .rl'));
    var card=hero.querySelector('.reel-card');
    var cimgs=[].slice.call(hero.querySelectorAll('.reel-card .rc'));
    var cname=hero.querySelector('.rc-name'), cnum=hero.querySelector('.rc-num');
    var n=base.length; if(!n) return;
    var nameEl=hero.querySelector('.rname'), numEl=hero.querySelector('.rn'),
        bar=hero.querySelector('.rbar i'), btn=hero.querySelector('.reel-btn'),
        lbl=hero.querySelector('.rlbl');
    var data=w.SX_REEL||{names:[],nums:[]};
    var idx=-1, playing=false, timer=null, canHover=w.matchMedia('(hover:hover)').matches;
    var ar=d.documentElement.lang==='ar';
    function show(i){
      i=((i%n)+n)%n; if(i===idx) return; idx=i;
      base.forEach(function(im,k){ im.classList.toggle('on',k===i); });
      cimgs.forEach(function(im,k){ im.classList.toggle('on',k===i); });
      if(nameEl) nameEl.textContent=data.names[i]||'';
      if(numEl) numEl.textContent=(data.nums&&data.nums[i])||('0'+(i+1));
      if(cname) cname.textContent=data.names[i]||'';
      if(cnum) cnum.textContent=(data.nums&&data.nums[i])||('0'+(i+1));
      if(bar) bar.style.width=((i+1)/n*100).toFixed(2)+'%';
    }
    function setPlaying(on){
      playing=on;
      if(btn) btn.setAttribute('aria-pressed',on?'true':'false');
      if(lbl) lbl.textContent=on?(ar?'وقّف':'Pause'):(ar?'شغّل الريل':'Play the reel');
      if(timer){ clearInterval(timer); timer=null; }
      if(on) timer=setInterval(function(){ show(idx+1); },1500);
    }
    if(btn) btn.addEventListener('click',function(){ setPlaying(!playing); });
    show(0);
    if(rm) return;
    var seenPointer=false;
    var cardOn=false, cx=0, cy=0, tx=0, ty=0;
    hero.addEventListener('pointermove',function(e){
      seenPointer=true;
      var r=hero.getBoundingClientRect();
      var px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
      hero.style.setProperty('--mx',(px*100).toFixed(2)+'%');
      hero.style.setProperty('--my',(py*100).toFixed(2)+'%');
      if(!playing) show(Math.floor(px*n));
      if(card){
        var cw=card.offsetWidth, ch=card.offsetHeight;
        var h1=hero.querySelector('h1');
        var band=Math.max(96, (h1?h1.offsetTop:r.height*0.55)-ch-14);
        tx=Math.max(16,Math.min(r.width-cw-16, e.clientX-r.left+26));
        ty=Math.max(86,Math.min(band, e.clientY-r.top-ch*0.5));
        if(!cardOn){ cardOn=true; card.classList.add('on'); cx=tx; cy=ty; card.style.transform='translate3d('+cx+'px,'+cy+'px,0)'; }
      }
    },{passive:true});
    if(card){
      hero.addEventListener('pointerleave',function(){ cardOn=false; card.classList.remove('on'); });
      (function follow(){
        cx+=(tx-cx)*.12; cy+=(ty-cy)*.12;
        card.style.transform='translate3d('+cx.toFixed(1)+'px,'+cy.toFixed(1)+'px,0)';
        requestAnimationFrame(follow);
      })();
    }
    // idle: let the reel drift on its own so the hero is never static
    var lastMove=Date.now();
    hero.addEventListener('pointermove',function(){ lastMove=Date.now(); },{passive:true});
    setInterval(function(){
      if(playing || d.hidden) return;
      if(Date.now()-lastMove>3500) show(idx+1);
    },3200);
  })();

  // magnetic buttons
  if(!rm && w.matchMedia('(hover:hover)').matches){
    d.querySelectorAll('.btn,.big-link').forEach(function(b){
      b.addEventListener('pointermove',function(e){
        var r=b.getBoundingClientRect();
        var x=(e.clientX-r.left-r.width/2)*.16, y=(e.clientY-r.top-r.height/2)*.22;
        b.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
      });
      b.addEventListener('pointerleave',function(){ b.style.transform=''; });
    });
  }

  // liquid-metal mark (WebGL2, phones get a lighter path, honours reduced motion)
  (function(){
    if(rm) return;
    if(!d.createElement('canvas').getContext('webgl2')) return;
    var s=d.createElement('script'); s.src='liquid.js'; s.defer=true;
    s.onerror=function(){};
    d.body.appendChild(s);
  })();

  // shader gradient behind the statement (loaded only when it comes near)
  (function(){
    if(rm) return;
    var st=d.querySelector('.statement'); if(!st) return;
    var loaded=false;
    function go(){
      if(loaded) return; loaded=true;
      var s=d.createElement('script'); s.src='shadergrad.js'; s.defer=true;
      s.onerror=function(){ st.classList.add('sg-off'); };
      d.body.appendChild(s);
    }
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ if(es[0].isIntersecting) go(); },{rootMargin:'300px'}).observe(st);
    } else go();
  })();

  // year
  var y=d.querySelector('[data-year]'); if(y) y.textContent=new Date().getFullYear();
})();
