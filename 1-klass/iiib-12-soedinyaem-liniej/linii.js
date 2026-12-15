/* ===== Урок «Соединяем линией»: общие слова линий и мыши =====
   Одна механика на всех экранах (сверка, строка 11): нажал — веди — отпустил;
   тычок без движения линии не даёт (П-1, антикликер). Код по-фортовски.
   Экран урока — объект с словами nazhal(t), vedet(t), otpustil(t), tychok(t); t — точка {x, y} поля. */
window.Linii = (function () {
'use strict';
var NS = 'http://www.w3.org/2000/svg';
/* SDVIG — на сколько единиц поля надо сдвинуть мышь, чтобы это было «веду», а не тычок. */
var SDVIG = 8;
/* mysh — что сейчас делает мышь: idet — кнопка нажата; start — где нажали; sdvig — уже вели; ekran — кому передаём. */
var mysh = { idet: false, start: null, sdvig: false, ekran: null };

// svg: новый элемент SVG с атрибутами, внутри roditel
function svg(teg, atributy, roditel) {
  var e = document.createElementNS(NS, teg);
  var k;
  for (k in atributy) { e.setAttribute(k, atributy[k]); }
  if (roditel) { roditel.appendChild(e); }
  return e;
}

// rasstoyanie: расстояние между точками a и b
function rasstoyanie(a, b) {
  var d = Math.hypot(a.x - b.x, a.y - b.y);
  return d;
}

// blizhajshaya: номер ближайшей к t точки списка не дальше radius; нет такой — -1
function blizhajshaya(spisok, t, radius) {
  var nomer = -1;
  var luchshee = radius;
  var i;
  for (i = 0; i < spisok.length; i++) {
    if (spisok[i] && rasstoyanie(spisok[i], t) <= luchshee) { luchshee = rasstoyanie(spisok[i], t); nomer = i; }
  }
  return nomer;
}

// liniya: отрезок a → b в слое; sostoyanie — vedu, verno, neverno, spit
function liniya(sloj, a, b, sostoyanie) {
  var l = svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y }, sloj);
  pokrasit(l, sostoyanie);
  return l;
}

// dotyanut: конец линии — в точку b
function dotyanut(l, b) {
  l.setAttribute('x2', b.x);
  l.setAttribute('y2', b.y);
  return l;
}

// konecLinii: точка конца линии
function konecLinii(l) {
  var t = { x: Number(l.getAttribute('x2')), y: Number(l.getAttribute('y2')) };
  return t;
}

// pokrasit: состояние линии классом (vedu — жёлтая, verno — зелёная, neverno — красная, spit — тень)
function pokrasit(l, sostoyanie) {
  l.setAttribute('class', 'liniya liniya--' + sostoyanie);
  return l;
}

// kruzhok: круг в точке t радиуса r с классом
function kruzhok(sloj, t, r, klass) {
  var k = svg('circle', { cx: t.x, cy: t.y, r: r, 'class': klass }, sloj);
  return k;
}

// podpis: надпись в точке t с классом
function podpis(sloj, t, tekst, klass) {
  var p = svg('text', { x: t.x, y: t.y, 'class': klass }, sloj);
  p.textContent = tekst;
  return p;
}

// ubrat: убрать элемент со страницы (нет элемента — ничего)
function ubrat(e) {
  if (e && e.parentNode) { e.parentNode.removeChild(e); }
  return null;
}

// ochistit: убрать всё из слоя
function ochistit(sloj) {
  while (sloj.firstChild) { sloj.removeChild(sloj.firstChild); }
  return sloj;
}

// peremeshat: новый список в случайном порядке
function peremeshat(spisok) {
  var a = spisok.slice();
  var i, j, z;
  for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); z = a[i]; a[i] = a[j]; a[j] = z; }
  return a;
}

// tochkaSobytiya: где мышь, в единицах поля
function tochkaSobytiya(pole, e) {
  var p = pole.createSVGPoint();
  var t;
  p.x = e.clientX;
  p.y = e.clientY;
  t = p.matrixTransform(pole.getScreenCTM().inverse());
  return { x: t.x, y: t.y };
}

// nazhatie: кнопку нажали на поле — запомнить и сказать экрану
function nazhatie(pole, kto, e) {
  var t = tochkaSobytiya(pole, e);
  e.preventDefault();
  mysh.idet = true; mysh.start = t; mysh.sdvig = false; mysh.ekran = kto();
  if (pole.setPointerCapture) { pole.setPointerCapture(e.pointerId); }
  if (mysh.ekran) { mysh.ekran.nazhal(t); }
  return t;
}

// dvizhenie: мышь движется с нажатой кнопкой — экран тянет линию
function dvizhenie(pole, e) {
  var t = null;
  if (mysh.idet && mysh.ekran) {
    t = tochkaSobytiya(pole, e);
    if (rasstoyanie(t, mysh.start) > SDVIG) { mysh.sdvig = true; }
    if (mysh.sdvig) { mysh.ekran.vedet(t); }
  }
  return t;
}

// otpuskanie: кнопку отпустили — линия, если вели; тычок, если не вели
function otpuskanie(pole, e) {
  var t = tochkaSobytiya(pole, e);
  if (mysh.idet && mysh.ekran && mysh.sdvig) { mysh.ekran.otpustil(t); }
  if (mysh.idet && mysh.ekran && !mysh.sdvig) { mysh.ekran.tychok(t); }
  mysh.idet = false;
  return t;
}

// podklyuchitMysh: поле слушает мышь; kto() — экран, который сейчас играет
function podklyuchitMysh(pole, kto) {
  pole.addEventListener('pointerdown', function (e) { nazhatie(pole, kto, e); });
  pole.addEventListener('pointermove', function (e) { dvizhenie(pole, e); });
  pole.addEventListener('pointerup', function (e) { otpuskanie(pole, e); });
  pole.addEventListener('pointercancel', function (e) { otpuskanie(pole, e); });
  return pole;
}

return {
  svg: svg, rasstoyanie: rasstoyanie, blizhajshaya: blizhajshaya, liniya: liniya, dotyanut: dotyanut,
  konecLinii: konecLinii, pokrasit: pokrasit, kruzhok: kruzhok, podpis: podpis, ubrat: ubrat,
  ochistit: ochistit, peremeshat: peremeshat, podklyuchitMysh: podklyuchitMysh
};
})();
