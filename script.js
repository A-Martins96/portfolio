// Desenha a ilustração da "nota por segundo" do caso Cortes Live.
// Dados sintéticos e fixos (não são de uma live real): ruído suave + três picos.
(function () {
  var svg = document.getElementById("score");
  if (!svg) return;
  var NS = "http://www.w3.org/2000/svg";
  var W = 400, H = 220, L = 30, R = 8, T = 18, B = 26;
  var n = 120;
  var peaks = [{ at: 22, h: 78 }, { at: 63, h: 92 }, { at: 98, h: 70 }];

  // Gerador determinístico, para a curva ser sempre a mesma.
  var seed = 7;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  var vals = [];
  for (var i = 0; i < n; i++) {
    var v = 18 + 10 * Math.sin(i / 7) + rnd() * 10;
    peaks.forEach(function (p) { v += p.h * Math.exp(-Math.pow((i - p.at) / 3.2, 2)); });
    vals.push(Math.min(100, v));
  }

  function x(i) { return L + (i / (n - 1)) * (W - L - R); }
  function y(v) { return T + (1 - v / 100) * (H - T - B); }
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e);
    return e;
  }

  var grid = el("g", { "class": "grid" });
  [0, 50, 100].forEach(function (v) {
    el("line", { x1: L, x2: W - R, y1: y(v), y2: y(v) }, grid);
    var t = el("text", { x: L - 6, y: y(v) + 3, "text-anchor": "end", "class": "axis" });
    t.textContent = v;
  });
  var lbl = el("text", { x: W - R, y: H - 6, "text-anchor": "end", "class": "axis" });
  lbl.textContent = "tempo da live →";
  var lbl2 = el("text", { x: L, y: H - 6, "class": "axis" });
  lbl2.textContent = "nota";

  peaks.forEach(function (p, k) {
    var g = el("g", { "class": "cut" });
    var x0 = x(p.at - 9), x1 = x(p.at + 4);
    el("rect", { x: x0, y: T, width: x1 - x0, height: H - T - B }, g);
    var t = el("text", { x: (x0 + x1) / 2, y: T - 5, "text-anchor": "middle" }, g);
    t.textContent = "corte " + String(k + 1).padStart(2, "0");
  });

  var d = vals.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1); }).join(" ");
  el("path", { d: d + " L" + x(n - 1) + " " + y(0) + " L" + x(0) + " " + y(0) + " Z", "class": "area" });
  el("path", { d: d, "class": "curve" });

  peaks.forEach(function (p) {
    el("circle", { cx: x(p.at), cy: y(vals[p.at]), r: 3.5, "class": "dot" });
  });
})();
