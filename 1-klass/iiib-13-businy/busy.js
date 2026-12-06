/* ===== «Ночная нить»: бусины — рисунок, бирка с буквой, клавиатура, нить =====
   Бусина — {cvet, forma, bukva}: cvet — id мемослова из TEKST.cveta (или 'belyj'), forma — из TEKST.formy
   (или 'zvezda', 'serdce' у выдумок), bukva — строчная русская буква мемослова. Код по-фортовски. */
window.Busy = (function () {
'use strict';
var T = window.TEKST;
var NS = 'http://www.w3.org/2000/svg';
var NIT_Y = 470, NIT_SHAG = 46, NIT_R = 19;

// svg: новый элемент SVG с атрибутами, вложенный в roditel
function svg(teg, atr, roditel) {
  var u = document.createElementNS(NS, teg);
  Object.keys(atr || {}).forEach(k => u.setAttribute(k, atr[k]));
  if (roditel) { roditel.appendChild(u); }
  return u;
}

// ochistit: убрать всё изнутри узла
function ochistit(uzel) {
  while (uzel && uzel.firstChild) { uzel.removeChild(uzel.firstChild); }
  return uzel;
}

// cvetGruppy: строка цвета из TEKST.cveta по id
function cvetGruppy(id) {
  var g = T.cveta.filter(c => c.id === id)[0];
  return g;
}

// cvetZalivki: цвет заливки бусины (белая выдумка — белый)
function cvetZalivki(id) {
  var c = id === 'belyj' ? T.belyj : cvetGruppy(id).cvet;
  return c;
}

// tochkiMnogougolnika: вершины многоугольника вокруг (x, y); radiusy — радиусы вершин по кругу
function tochkiMnogougolnika(x, y, radiusy, povorot) {
  var n = radiusy.length;
  var t = radiusy.map((r, i) => (x + r * Math.cos(povorot + 2 * Math.PI * i / n)).toFixed(1) + ',' + (y + r * Math.sin(povorot + 2 * Math.PI * i / n)).toFixed(1));
  return t.join(' ');
}

// teloBusiny: фигура бусины нужной формы в группе g
function teloBusiny(g, forma, x, y, r) {
  var verh = -Math.PI / 2;
  var f = {
    krug: () => svg('circle', { cx: x, cy: y, r: r }, g),
    kvadrat: () => svg('rect', { x: x - r * 0.88, y: y - r * 0.88, width: r * 1.76, height: r * 1.76, rx: r * 0.18 }, g),
    treug: () => svg('polygon', { points: tochkiMnogougolnika(x, y + r * 0.2, [r * 1.15, r * 1.15, r * 1.15], verh) }, g),
    zvezda: () => svg('polygon', { points: tochkiMnogougolnika(x, y, [r, r * 0.45, r, r * 0.45, r, r * 0.45, r, r * 0.45, r, r * 0.45], verh) }, g),
    serdce: () => svg('path', { d: 'M' + x + ',' + (y + r) + ' C' + (x - r * 1.6) + ',' + (y - r * 0.2) + ' ' + (x - r * 0.6) + ',' + (y - r * 1.3) + ' ' + x + ',' + (y - r * 0.4) + ' C' + (x + r * 0.6) + ',' + (y - r * 1.3) + ' ' + (x + r * 1.6) + ',' + (y - r * 0.2) + ' ' + x + ',' + (y + r) + 'Z' }, g)
  }[forma]();
  return f;
}

// birka: бирка с буквой под бусиной
function birka(g, bukva, x, y) {
  svg('rect', { 'class': 'birka', x: x - 22, y: y, width: 44, height: 38, rx: 9 }, g);
  svg('text', { 'class': 'birka-bukva', x: x, y: y + 29 }, g).textContent = bukva.toUpperCase();
  return g;
}

// narisovat: бусина в слое roditel; s_birkoj — подписать букву
function narisovat(roditel, b, x, y, r, sBirkoj) {
  var g = svg('g', { 'class': 'busina' }, roditel);
  var telo = teloBusiny(g, b.forma, x, y, r);
  telo.setAttribute('class', 'busina-telo');
  telo.style.fill = b.cvet === 'seryj' ? '' : cvetZalivki(b.cvet);
  svg('circle', { 'class': 'busina-dyrka', cx: x, cy: y, r: r * 0.16 }, g);
  if (sBirkoj && b.bukva) { birka(g, b.bukva, x, y + r + 8); }
  return g;
}

// bukvaKlavishi: русская буква нажатой клавиши (по месту клавиши) или ''
function bukvaKlavishi(e) {
  var b = T.klavishi[e.code] || '';
  return b;
}

// gruppaBukvy: id мемослова, в котором есть буква, или ''
function gruppaBukvy(bukva) {
  var g = T.cveta.filter(c => c.slovo.toLowerCase().indexOf(bukva) >= 0)[0];
  return g ? g.id : '';
}

// sluchajnoe: случайный элемент списка
function sluchajnoe(spisok) {
  var e = spisok[Math.floor(Math.random() * spisok.length)];
  return e;
}

// peremeshat: новый список в случайном порядке
function peremeshat(spisok) {
  var s = spisok.slice();
  var i, j, t;
  for (i = s.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = s[i]; s[i] = s[j]; s[j] = t; }
  return s;
}

// bukvaDlya: свободная буква мемослова цвета (zanyato — уже взятые буквы); выдумке — любая свободная
function bukvaDlya(cvet, zanyato) {
  var slovo = cvet === 'belyj' ? 'йцукенгшщзфывапролджэмитьячс' : cvetGruppy(cvet).slovo.toLowerCase();
  var svobodnye = slovo.split('').filter(b => zanyato.indexOf(b) < 0);
  var b = sluchajnoe(svobodnye.length ? svobodnye : slovo.split(''));
  zanyato.push(b);
  return b;
}

// busina: новая бусина с буквой (буква не повторяет занятые)
function busina(cvet, forma, zanyato) {
  var b = { cvet: cvet, forma: forma, bukva: bukvaDlya(cvet, zanyato) };
  return b;
}

// vseVidy: все виды наших бусин — [cvet, forma] (цвет × форма)
function vseVidy() {
  var v = [];
  T.cveta.forEach(c => T.formy.forEach(f => v.push([c.id, f.id])));
  return v;
}

// vidyPohozhie: виды из немногих цветов (все формы) — бусины похожи друг на друга; nado — цвета, которые взять обязательно
function vidyPohozhie(n, nado) {
  var cveta = nado.concat(peremeshat(T.cveta.map(c => c.id).filter(c => nado.indexOf(c) < 0))).slice(0, Math.max(nado.length, Math.ceil(n / 3)));
  var vidy = [];
  cveta.forEach(c => T.formy.forEach(f => vidy.push([c, f.id])));
  return peremeshat(vidy);
}

// raznye: n бусин разных видов с разными буквами; pohozhie — из немногих цветов
function raznye(n, zanyato, pohozhie) {
  var vidy = pohozhie ? vidyPohozhie(n, []) : peremeshat(vseVidy());
  var b = vidy.slice(0, n).map(v => busina(v[0], v[1], zanyato));
  return b;
}

// odinakovye: совпадают ли у бусин цвет и форма
function odinakovye(a, b) {
  var da = a.cvet === b.cvet && a.forma === b.forma;
  return da;
}

// opisanie: «жёлтую квадратную» — цвет и форма бусины словами
function opisanie(b) {
  var f = T.formy.filter(x => x.id === b.forma)[0];
  return cvetGruppy(b.cvet).kakuyu + ' ' + f.kakuyu;
}

// pozicii: n мест на поле — ряды по 5–6, поле 1000 × 380
function pozicii(n) {
  var vRyadu = n > 10 ? 6 : 5;
  var ryadov = Math.ceil(n / vRyadu);
  var shagY = ryadov > 1 ? 240 / (ryadov - 1) : 0;
  var verh = ryadov > 1 ? 80 : 200;
  var p = [];
  var i;
  for (i = 0; i < n; i++) { p.push({ x: 120 + (i % vRyadu) * (760 / (vRyadu - 1)), y: verh + Math.floor(i / vRyadu) * shagY }); }
  return p;
}

// klass: на время поставить класс узлу (встряхнуть, мигнуть)
function klass(uzel, imya, ms) {
  uzel.classList.add(imya);
  setTimeout(() => uzel.classList.remove(imya), ms);
  return uzel;
}

// nit: нарисовать нить внизу поля
function nit(sloj) {
  svg('line', { 'class': 'nit', x1: 16, y1: NIT_Y, x2: 984, y2: NIT_Y }, sloj);
  return sloj;
}

// nanizat: бусина на нить, место nomer (0, 1, 2…)
function nanizat(sloj, b, nomer) {
  var g = narisovat(sloj, b, 40 + (nomer % 21) * NIT_SHAG, NIT_Y, NIT_R, false);
  klass(g, 'busina--nanizana', 600);
  return g;
}

return { svg: svg, ochistit: ochistit, narisovat: narisovat, bukvaKlavishi: bukvaKlavishi, gruppaBukvy: gruppaBukvy,
  sluchajnoe: sluchajnoe, peremeshat: peremeshat, busina: busina, raznye: raznye, vseVidy: vseVidy, odinakovye: odinakovye,
  opisanie: opisanie, vidyPohozhie: vidyPohozhie, pozicii: pozicii, klass: klass, nit: nit, nanizat: nanizat, cvetZalivki: cvetZalivki, cvetGruppy: cvetGruppy };
})();
