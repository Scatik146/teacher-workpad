/* ===== Рисунки консоли: карта неба, точки графика (одно место для приложения и доски) =====
   Код по-фортовски. SVG рисуется в элемент, который передал урок.
   Настройки карты: {klass(o) → класс точки, podpisi: true|false, nazhatie(o) — щелчок по отметке, metka(o) → текст рядом}. */
(function () {
'use strict';
var SVG = 'http://www.w3.org/2000/svg';

// svgEl: элемент SVG с атрибутами
function svgEl(teg, atributy) {
  var e = document.createElementNS(SVG, teg);
  Object.keys(atributy || {}).forEach(function (k) { e.setAttribute(k, atributy[k]); });
  return e;
}

// tekstSvg: надпись SVG в точке
function tekstSvg(x, y, tekst, klass) {
  var t = svgEl('text', { x: x, y: y, 'class': klass || '' });
  t.textContent = tekst;
  return t;
}

// ochistit: убрать всё из элемента
function ochistit(e) {
  while (e.firstChild) { e.removeChild(e.firstChild); }
  return e;
}

// setkaNeba: круги высоты и стороны света — фон карты
function setkaNeba(svg) {
  [45, 30, 15].forEach(function (r) { svg.appendChild(svgEl('circle', { cx: 50, cy: 50, r: r, 'class': 'nebo-krug' })); });
  svg.appendChild(svgEl('line', { x1: 50, y1: 3, x2: 50, y2: 97, 'class': 'nebo-krug' }));
  svg.appendChild(svgEl('line', { x1: 3, y1: 50, x2: 97, y2: 50, 'class': 'nebo-krug' }));
  [['С', 50, 3.5], ['Ю', 50, 99.5], ['В', 98, 51.5], ['З', 1, 51.5]].forEach(function (s) { svg.appendChild(tekstSvg(s[1], s[2], s[0], 'nebo-storona')); });
  return svg;
}

// otmetkaNeba: одна отметка на карте — кружок, подпись, щелчок
function otmetkaNeba(o, n) {
  var g = svgEl('g', { 'class': 'otmetka ' + (n.klass ? n.klass(o) : ''), 'data-id': o.id });
  g.appendChild(svgEl('circle', { cx: o.x, cy: o.y, r: n.nazhatie ? 3.2 : 1.6 }));
  if (n.podpisi) { g.appendChild(tekstSvg(o.x + 2.6, o.y - 1.8, o.id.replace('ОТ-', ''), 'otmetka-nomer')); }
  if (n.metka && n.metka(o)) { g.appendChild(tekstSvg(o.x - 1.4, o.y + 1.3, n.metka(o), 'otmetka-metka')); }
  if (n.nazhatie) { g.addEventListener('click', function () { n.nazhatie(o); }); }
  return g;
}

// narisovatNebo: карта неба со всеми отметками ночи
function narisovatNebo(svg, noch, n) {
  ochistit(svg);
  svg.setAttribute('viewBox', '0 0 100 100');
  setkaNeba(svg);
  noch.forEach(function (o) { svg.appendChild(otmetkaNeba(o, n || {})); });
  return svg;
}

window.Karta = { svgEl: svgEl, tekstSvg: tekstSvg, ochistit: ochistit, narisovatNebo: narisovatNebo };
})();
