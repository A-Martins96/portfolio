// Movimento e interações. Tudo é melhoria progressiva: sem JavaScript, ou com
// "reduzir movimento" ligado, o conteúdo aparece completo e parado.
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasIO = "IntersectionObserver" in window;
  var introMs = root.classList.contains("intro-on") ? 1500 : 0;
  var each = function (sel, fn) { Array.prototype.forEach.call(doc.querySelectorAll(sel), fn); };

  // 0. Abertura: clique ou tecla pula; some sozinha pelo CSS mesmo se este script falhar.
  var intro = doc.querySelector(".intro");
  if (intro && introMs) {
    var skip = function () { root.classList.add("intro-skip"); introMs = 100; };
    addEventListener("keydown", skip, { once: true });
    intro.addEventListener("pointerdown", skip, { once: true });
    intro.addEventListener("animationend", function (e) { if (e.animationName === "intro-out") intro.remove(); });
  }
  var afterIntro = function (fn) { setTimeout(fn, Math.max(0, introMs - performance.now())); };

  // 1. Rolagem: barra de leitura, cabeçalho, voltar ao topo e linha do tempo (um rAF por quadro).
  var top = doc.querySelector(".top"), bar = doc.querySelector(".progress"), toTop = doc.querySelector(".to-top");
  var tl = doc.querySelector(".timeline"), tlItems = tl ? tl.querySelectorAll("li") : [];
  if (tl && !reduce) tl.classList.add("tl-on");
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = scrollY, max = root.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, y / max) : 0;
    if (bar) bar.style.setProperty("--p", p.toFixed(4));
    if (toTop) { toTop.style.setProperty("--p", p.toFixed(4)); toTop.classList.toggle("show", y > 640); }
    if (top) top.classList.toggle("scrolled", y > 8);
    if (tl && !reduce) {
      var r = tl.getBoundingClientRect();
      var tp = Math.max(0, Math.min(1, (innerHeight * 0.62 - r.top) / r.height));
      tl.style.setProperty("--tp", tp.toFixed(4));
      for (var i = 0; i < tlItems.length; i++) tlItems[i].classList.toggle("lit", tp * r.height >= tlItems[i].offsetTop + 24);
    }
  }
  var tick = function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  onScroll();

  // 2. Menu: marca a seção que cruza a faixa central da tela.
  var links = Array.prototype.slice.call(doc.querySelectorAll('.top nav a[href^="#"]'));
  if (hasIO) {
    var inBand = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { inBand[e.target.id] = e.isIntersecting; });
      var current = null;
      links.forEach(function (a) { if (inBand[a.getAttribute("href").slice(1)]) current = a; });
      links.forEach(function (a) {
        a.classList.toggle("active", a === current);
        if (a === current) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    links.forEach(function (a) { var s = doc.getElementById(a.getAttribute("href").slice(1)); if (s) spy.observe(s); });
  }

  // 3. Transição entre seções (View Transitions API) nos links internos.
  if (doc.startViewTransition && !reduce) {
    doc.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href").slice(1), target = id && doc.getElementById(id);
      if (!target) return;
      e.preventDefault();
      root.dataset.dir = target.getBoundingClientRect().top >= 0 ? "down" : "up";
      var t = doc.startViewTransition(function () {
        target.scrollIntoView({ behavior: "instant", block: "start" });
        if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
      });
      t.finished.finally(function () {
        delete root.dataset.dir;
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });
    });
  }

  // 4. Revelação ao rolar, em cascata dentro de cada grupo.
  if (!reduce && hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
    [[".resumo dl > div", 90], [".ia-grid article", 110], [".timeline li", 110]].forEach(function (g) {
      each(g[0], function (el, i) { el.style.setProperty("--d", i * g[1] + "ms"); });
    });
    var fold = innerHeight;
    each(".resumo dl > div, .sec-head, .ia-grid article, .laudo, .timeline li, .certs, .contato-card", function (el) {
      if (el.getBoundingClientRect().top < fold) return;
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  // 5. Contadores dos números do resumo.
  if (!reduce && hasIO) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        afterIntro(function () { count(e.target); });
      });
    }, { threshold: 0.6 });
    each(".resumo dt", function (el) {
      var m = el.textContent.trim().match(/^(\d+)(.*)$/);
      if (!m) return;
      el.dataset.to = m[1]; el.dataset.suf = m[2]; el.textContent = "0" + m[2];
      cio.observe(el);
    });
  }
  function count(el) {
    var to = +el.dataset.to, suf = el.dataset.suf, t0 = 0, dur = 1400;
    (function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))) + suf;
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  // 6. Cartões com brilho que segue o cursor; botões magnéticos; ondulação ao clicar.
  if (fine) {
    each(".laudo, .ia-grid article, .resumo dl > div", function (el) {
      el.classList.add("spot");
      if (el.tagName !== "DIV" || !el.closest("dl")) {
        var ring = doc.createElement("span"); ring.className = "spot-ring"; ring.setAttribute("aria-hidden", "true"); el.appendChild(ring);
      }
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", e.clientX - r.left + "px");
        el.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  }
  if (!reduce) {
    each(".btn", function (b) {
      if (fine) {
        b.addEventListener("pointermove", function (e) {
          var r = b.getBoundingClientRect();
          b.style.setProperty("--tx", ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px");
          b.style.setProperty("--ty", ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px");
        });
        b.addEventListener("pointerleave", function () { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); });
      }
      b.addEventListener("pointerdown", function (e) {
        var r = b.getBoundingClientRect(), s = doc.createElement("span");
        s.className = "ripple";
        s.style.left = e.clientX - r.left + "px"; s.style.top = e.clientY - r.top + "px";
        s.style.setProperty("--rs", (Math.max(r.width, r.height) * 2.4 / 12).toFixed(1));
        b.appendChild(s);
        s.addEventListener("animationend", function () { s.remove(); });
      });
    });
  }

  // 7. Rede neural no fundo do topo (canvas), pausada fora da tela.
  var cv = doc.querySelector(".net");
  if (cv && cv.getContext) net(cv);
  function net(cv) {
    var ctx = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
    var W = 0, H = 0, nodes = [], mouse = { x: -1e4, y: -1e4 }, running = false, raf = 0, LINK = 130;
    function init() {
      var r = cv.getBoundingClientRect();
      if (Math.round(r.width) === W && nodes.length) return;
      W = Math.round(r.width); H = Math.round(r.height);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(18, Math.min(80, Math.round(W * H / (W < 700 ? 21000 : 15000))));
      nodes = [];
      for (var i = 0; i < n; i++) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .32, vy: (Math.random() - .5) * .32, r: Math.random() * 1.3 + .7, hot: Math.random() < .14 });
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var i, j, a, b, dx, dy, d;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (!reduce) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > W) a.vx *= -1;
          if (a.y < 0 || a.y > H) a.vy *= -1;
        }
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y;
          if (dx > LINK || dx < -LINK || dy > LINK || dy < -LINK) continue;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) { ctx.strokeStyle = "rgba(96,165,250," + ((1 - d / LINK) * .32).toFixed(3) + ")"; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        dx = a.x - mouse.x; dy = a.y - mouse.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < 170) { ctx.strokeStyle = "rgba(34,211,238," + ((1 - d / 170) * .55).toFixed(3) + ")"; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (a.hot) { ctx.fillStyle = "rgba(34,211,238,.16)"; ctx.beginPath(); ctx.arc(a.x, a.y, a.r + 4, 0, 6.283); ctx.fill(); }
        ctx.fillStyle = a.hot ? "rgba(34,211,238,.95)" : "rgba(147,197,253,.75)";
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
      }
    }
    function loop() { if (!running) return; draw(); raf = requestAnimationFrame(loop); }
    function start() { if (!running && !reduce) { running = true; raf = requestAnimationFrame(loop); } }
    function stop() { running = false; cancelAnimationFrame(raf); }
    init(); draw();
    if (reduce) return;
    var visible = true;
    if (hasIO) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; visible ? start() : stop(); }).observe(cv);
    doc.addEventListener("visibilitychange", function () { doc.hidden ? stop() : visible && start(); });
    var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { init(); draw(); }, 200); });
    if (fine) addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    start();
  }
})();
