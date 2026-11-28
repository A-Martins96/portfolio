// Melhorias progressivas: o site funciona inteiro sem JavaScript.
(function () {
  // 1. Marca no menu a seção que está na tela.
  var links = Array.prototype.slice.call(document.querySelectorAll('.top nav a[href^="#"]'));
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });

  if ("IntersectionObserver" in window) {
    var inBand = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { inBand[e.target.id] = e.isIntersecting; });
      // A seção ativa é a última (na ordem do menu) que cruza a faixa central da tela;
      // no topo da página, nenhuma fica marcada.
      var current = null;
      links.forEach(function (a) { var id = a.getAttribute("href").slice(1); if (inBand[id]) current = a; });
      links.forEach(function (a) {
        var on = a === current;
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spy.observe(s);
    });
  }

  // 2. Revela com suavidade os blocos que ainda estão abaixo da dobra.
  //    O que já está visível no carregamento nunca é escondido.
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  var fold = window.innerHeight;
  var targets = document.querySelectorAll(".resumo dl > div, .sec-head, .ia-grid article, .laudo, .timeline li, .certs, .contato-card");
  Array.prototype.forEach.call(targets, function (el) {
    if (el.getBoundingClientRect().top < fold) return;
    el.classList.add("reveal");
    io.observe(el);
  });
})();
