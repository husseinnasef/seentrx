(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var panels = [].slice.call(doc.querySelectorAll(".panel"));
  var TOTAL = panels.length;
  var cur = 0, busy = false, navOpen = false, themeBeforeNav = "dark";
  var wipe = doc.getElementById("wipe");
  var rail = doc.getElementById("rail");
  var curIdx = doc.getElementById("curIdx");
  var totIdx = doc.getElementById("totIdx");
  var menuBtn = doc.getElementById("menuBtn");
  var nav = doc.getElementById("nav");
  var shint = doc.getElementById("shint");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var still = /[?&]still=1/.test(location.search);
  if (still) root.classList.add("is-still");

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------- rail ---------- */
  panels.forEach(function (p, i) {
    var b = doc.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Section " + (i + 1));
    b.addEventListener("click", function () { goTo(i); });
    rail.appendChild(b);
  });
  var dots = [].slice.call(rail.children);
  totIdx.textContent = pad(TOTAL);

  /* ---------- theme ---------- */
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
  }

  /* ---------- panel switch ---------- */
  function activate(i, animate) {
    var next = panels[i];
    panels.forEach(function (p, k) {
      p.classList.toggle("is-active", k === i);
      if (k !== i) p.classList.remove("is-in");
    });
    applyTheme(next.getAttribute("data-theme") || "dark");
    dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });
    curIdx.textContent = pad(i + 1);
    doc.body.classList.toggle("is-scrolled", i > 0);
    var delay = still ? 0 : (animate && !reduce ? 120 : 0);
    setTimeout(function () { next.classList.add("is-in"); }, delay);
    next.scrollTop = 0;
  }

  function wipeAnim(from, to, skew, dur) {
    if (!wipe || reduce) return Promise.resolve();
    return wipe.animate(
      [{ transform: "translateY(" + from + "%) skewY(" + skew + "deg)" },
       { transform: "translateY(" + to + "%) skewY(0deg)" }],
      { duration: dur, easing: "cubic-bezier(.645,.045,.355,1)", fill: "forwards" }
    ).finished.catch(function () {});
  }

  function goTo(i, dir) {
    if (busy) return;
    i = Math.max(0, Math.min(TOTAL - 1, i));
    if (i === cur) return;
    if (dir === undefined) dir = i > cur ? 1 : -1;
    if (reduce) { cur = i; activate(i, false); return; }
    busy = true;
    var down = dir > 0;
    var startY = down ? 100 : -100, endY = down ? -100 : 100, sk = down ? 9 : -9;
    wipeAnim(startY, 0, sk, 520).then(function () {
      cur = i;
      activate(i, true);
      return wipeAnim(0, endY, -sk, 560);
    }).then(function () {
      if (wipe) wipe.style.transform = "translateY(" + startY + "%)";
      busy = false;
    });
  }
  function next() { goTo(cur + 1, 1); }
  function prev() { goTo(cur - 1, -1); }

  /* ---------- inputs ---------- */
  var acc = 0, accT = 0;
  window.addEventListener("wheel", function (e) {
    if (navOpen) return;
    var d = e.deltaY;
    if (Math.abs(d) < 2) return;
    var now = Date.now();
    if (now - accT > 240) acc = 0;
    accT = now;
    acc += d;
    if (Math.abs(acc) < 46) return;
    var dir = acc > 0 ? 1 : -1;
    acc = 0;
    var p = panels[cur];
    if (p.scrollHeight > p.clientHeight + 4) {
      var atEnd = p.scrollTop + p.clientHeight >= p.scrollHeight - 2;
      var atTop = p.scrollTop <= 2;
      if (!(dir > 0 && atEnd) && !(dir < 0 && atTop)) return;
    }
    if (dir > 0) next(); else prev();
  }, { passive: true });

  var ty = 0, tx = 0, touching = false;
  window.addEventListener("touchstart", function (e) {
    if (navOpen || e.touches.length !== 1) return;
    touching = true; ty = e.touches[0].clientY; tx = e.touches[0].clientX;
  }, { passive: true });
  window.addEventListener("touchend", function (e) {
    if (!touching) return;
    touching = false;
    var t = e.changedTouches[0];
    var dy = ty - t.clientY, dx = tx - t.clientX;
    if (Math.abs(dy) < 52 || Math.abs(dy) < Math.abs(dx)) return;
    var p = panels[cur];
    if (p.scrollHeight > p.clientHeight + 4) {
      var atEnd = p.scrollTop + p.clientHeight >= p.scrollHeight - 2;
      var atTop = p.scrollTop <= 2;
      if (!(dy > 0 && atEnd) && !(dy < 0 && atTop)) return;
    }
    if (dy > 0) next(); else prev();
  }, { passive: true });

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && navOpen) { toggleNav(false); return; }
    if (navOpen) return;
    if (["ArrowDown", "PageDown", " "].indexOf(e.key) > -1) { e.preventDefault(); next(); }
    else if (["ArrowUp", "PageUp"].indexOf(e.key) > -1) { e.preventDefault(); prev(); }
    else if (e.key === "Home") { e.preventDefault(); goTo(0); }
    else if (e.key === "End") { e.preventDefault(); goTo(TOTAL - 1); }
  });

  [].slice.call(doc.querySelectorAll(".arw")).forEach(function (b) {
    b.addEventListener("click", function () {
      b.getAttribute("data-dir") === "1" ? next() : prev();
    });
  });
  if (shint) shint.addEventListener("click", next);

  [].slice.call(doc.querySelectorAll("[data-goto]")).forEach(function (a) {
    a.addEventListener("click", function (e) {
      var i = parseInt(a.getAttribute("data-goto"), 10);
      if (isNaN(i)) return;
      e.preventDefault();
      if (navOpen) toggleNav(false);
      setTimeout(function () { goTo(i); }, navOpen ? 260 : 0);
    });
  });

  /* ---------- menu ---------- */
  function toggleNav(open) {
    navOpen = open;
    nav.classList.toggle("is-open", open);
    nav.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      themeBeforeNav = root.getAttribute("data-theme") || "dark";
      applyTheme("light");
      doc.body.classList.add("is-locked");
    } else {
      applyTheme(themeBeforeNav);
      doc.body.classList.remove("is-locked");
    }
  }
  menuBtn.addEventListener("click", function () { toggleNav(!navOpen); });

  /* ---------- cursor ---------- */
  var cursor = doc.querySelector(".cursor");
  var cDot = doc.querySelector(".cursor__dot");
  var cGlow = doc.querySelector(".cursor__glow");
  var mx = 0, my = 0, gx = 0, gy = 0, dx = 0, dy = 0;
  if (cursor && window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      cursor.classList.add("is-on");
      var heroMark = doc.querySelector(".hero__mark");
      if (heroMark) {
        heroMark.style.setProperty("--mx", ((mx / window.innerWidth) - .5).toFixed(3));
        heroMark.style.setProperty("--my", ((my / window.innerHeight) - .5).toFixed(3));
      }
    }, { passive: true });
    doc.addEventListener("mouseleave", function () { cursor.classList.remove("is-on"); });
    (function loop() {
      dx += (mx - dx) * 0.35; dy += (my - dy) * 0.35;
      gx += (mx - gx) * 0.09; gy += (my - gy) * 0.09;
      if (cDot) cDot.style.transform = "translate(" + dx + "px," + dy + "px) translate(-50%,-50%)";
      if (cGlow) cGlow.style.transform = "translate(" + gx + "px," + gy + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();
    var hot = "a,button,.cell,.sw,.mascot__frame";
    doc.addEventListener("mouseover", function (e) {
      if (e.target.closest && e.target.closest(hot)) cursor.classList.add("is-hot");
    });
    doc.addEventListener("mouseout", function (e) {
      if (e.target.closest && e.target.closest(hot)) cursor.classList.remove("is-hot");
    });
  }

  /* ---------- start ---------- */
  var startIdx = 0;
  var m = /[#&?]p(?:anel)?-?=(\d+)/.exec(location.hash + location.search) ||
          /#panel-(\d+)/.exec(location.hash);
  if (m) startIdx = Math.max(0, Math.min(TOTAL - 1, parseInt(m[1], 10)));
  cur = startIdx;
  activate(startIdx, false);

  var loader = doc.getElementById("loader");
  var bar = doc.getElementById("loaderBar");
  function finishLoader() {
    if (!loader || loader.classList.contains("is-done")) return;
    loader.classList.add("is-done");
    setTimeout(function () { loader.style.display = "none"; }, 600);
    setTimeout(function () { panels[cur].classList.add("is-in"); }, 180);
  }
  if (loader) {
    setTimeout(function () { loader.classList.add("is-in"); }, 60);
    var p = 0;
    var tick = setInterval(function () {
      p = Math.min(100, p + 8 + Math.random() * 14);
      if (bar) bar.style.transform = "scaleX(" + (p / 100) + ")";
      if (p >= 100) clearInterval(tick);
    }, 90);
    var ready = (doc.fonts && doc.fonts.ready) ? doc.fonts.ready : Promise.resolve();
    Promise.race([ready, new Promise(function (r) { setTimeout(r, 1600); })])
      .then(function () { setTimeout(finishLoader, 700); });
    setTimeout(finishLoader, 3400);
  } else {
    panels[cur].classList.add("is-in");
  }

  /* anchor / hash changes from outside */
  window.addEventListener("hashchange", function () {
    var h = /#panel-(\d+)/.exec(location.hash);
    if (h) goTo(parseInt(h[1], 10));
  });
})();
