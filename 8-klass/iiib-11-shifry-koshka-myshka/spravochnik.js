/* spravochnik.js — справочник мышки (домашнее задание): по разделу на каждый инструмент и финал из четырёх вариантов.
   Тексты — tekst.js (T); примеры считает shifry.js; анбур — TEKST.ALFAVITY.anbur из урока 2 кл. (одно знание — одно место).
   Ответы к заданиям — в конспекте учителя (kanva.js), здесь их нет. */
var PORYADOK = ['cezar', 'vizhener', 'zamena', 'tablica', 'shum', 'haffman', 'yazyk'];
var DZ_DLYA = { zamena: 'anbur' };   // у замены домашнее задание — анбуром

// el: элемент по id
function el(id) { return document.getElementById(id); }

// sozdat: новый элемент с классом и текстом
function sozdat(teg, klass, tekst) {
  var e = document.createElement(teg);
  if (klass) { e.className = klass; }
  if (tekst !== undefined) { e.textContent = tekst; }
  return e;
}

// stroka: строка таблицы из ячеек (klass — у каждой ячейки)
function stroka(yachejki, klass) {
  var tr = sozdat('tr');
  yachejki.forEach(function (t) { tr.appendChild(sozdat('td', klass, t)); });
  return tr;
}

// spisok: нумерованный или маркированный список
function spisok(teg, punkty) {
  var s = sozdat(teg);
  punkty.forEach(function (p) { s.appendChild(sozdat('li', '', p)); });
  return s;
}

// pustayaSetka: таблица h × w пустых клеток для работы на листе
function pustayaSetka(h, w) {
  var t = sozdat('table', 'setka'), i, j, ryad;
  for (i = 0; i < h; i++) {
    ryad = [];
    for (j = 0; j < w; j++) { ryad.push(''); }
    t.appendChild(stroka(ryad));
  }
  return t;
}

// linii: n пустых строк для ответа
function linii(n) {
  var d = sozdat('div'), i;
  for (i = 0; i < n; i++) { d.appendChild(sozdat('div', 'liniya')); }
  return d;
}

// chastPar: k-й элемент каждой пары (0 — что, 1 — чем)
function chastPar(pary, k) {
  var r = [];
  pary.forEach(function (p) { r.push(p[k]); });
  return r;
}

// dvaRyada: пары «что → чем» таблицей по kolonok столбцов (klass — у нижней строки)
function dvaRyada(pary, kolonok, klass) {
  var d = sozdat('div'), i, t, chast;
  for (i = 0; i < pary.length; i = i + kolonok) {
    t = sozdat('table'); chast = pary.slice(i, i + kolonok);
    t.appendChild(stroka(chastPar(chast, 0))); t.appendChild(stroka(chastPar(chast, 1), klass));
    d.appendChild(t);
  }
  return d;
}

/* ---------- особое в разделах ---------- */

// tablicaAnbura: русские буквы и знаки анбура
function tablicaAnbura() {
  var zn = TEKST.ALFAVITY.anbur.znaki, pary = [];
  Shifry.ABC.split('').forEach(function (b) { pary.push([b, zn[b.toLowerCase()] || '']); });
  return dvaRyada(pary, 17, 'anbur');
}

// primerTablicy: таблица примера ШИФРОВАТЬ, 3 столбца, по строкам
function primerTablicy() {
  var ts = Shifry.tablicaShifra('ШИФРОВАТЬ', { shirina: 3, zapolnit: 'stroki', chitat: 'stolbcy', stolbcy: '' }), t = sozdat('table', 'setka');
  ts.zapolnena.forEach(function (r) { t.appendChild(stroka(r)); });
  return t;
}

// knigaDz: словарь книги бункера для домашнего задания
function knigaDz(slova) {
  var pary = [];
  slova.forEach(function (s) { pary.push([s, Shifry.slovoBunkera(s)]); });
  return dvaRyada(pary, 6, '');
}

// osoboe: что ещё нужно разделу (таблица анбура, пример таблицы, дерево Хаффмана)
function osoboe(id) {
  var d = sozdat('div');
  if (id === 'zamena') { d.appendChild(sozdat('p', '', T.anburOb)); d.appendChild(tablicaAnbura()); }
  if (id === 'tablica') { d.appendChild(sozdat('p', '', 'Таблица примера (пишем по строкам):')); d.appendChild(primerTablicy()); }
  if (id === 'haffman') { d.appendChild(sozdat('h3', '', 'Как построить дерево')); d.appendChild(spisok('ol', T.haffmanDerevo)); d.appendChild(sozdat('p', 'primer', T.haffmanPrimer)); }
  return d;
}

/* ---------- домашнее задание ---------- */

// mestoOtveta: где писать ответ — клетки, таблица букв и дерево Хаффмана или строки
function mestoOtveta(dz) {
  var d = sozdat('div');
  if (dz.setka) { d.appendChild(pustayaSetka(dz.setka[0], dz.setka[1])); }
  if (dz.id === 'haffman') {
    var t = sozdat('table');
    t.appendChild(stroka(['буква', '', '', '', ''])); t.appendChild(stroka(['сколько раз', '', '', '', ''])); t.appendChild(stroka(['код', '', '', '', '']));
    d.appendChild(t); d.appendChild(sozdat('p', '', 'Дерево:')); d.appendChild(sozdat('div', 'derevo'));
  }
  if (dz.kniga) { d.appendChild(knigaDz(dz.kniga)); }
  d.appendChild(sozdat('p', '', 'Ответ:')); d.appendChild(linii(dz.id === 'haffman' ? 1 : 2));
  return d;
}

// blokDz: рамка домашнего задания к разделу
function blokDz(dz) {
  var d = sozdat('div', 'dz');
  d.appendChild(sozdat('b', 'zag', 'Домашнее задание'));
  d.appendChild(sozdat('p', '', dz.zadanie + ' Сообщение: ' + dz.vhod + '.'));
  d.appendChild(mestoOtveta(dz));
  return d;
}

// najtiDz: домашнее задание по id
function najtiDz(id) {
  var r = null;
  T.dz.forEach(function (z) { if (z.id === id) { r = z; } });
  return r;
}

/* ---------- верхний слой ---------- */

// razdel: раздел одного инструмента — как шифровать, пример, как расшифровать, слабое место, задание
function razdel(id, nomer) {
  var ins = T.instrumenty[id], s = sozdat('section');
  s.appendChild(sozdat('h2', '', nomer + '. ' + ins.imya));
  s.appendChild(sozdat('p', '', ins.korotko[0].toUpperCase() + ins.korotko.slice(1) + '.'));
  s.appendChild(sozdat('h3', '', 'Как зашифровать')); s.appendChild(spisok('ol', ins.ob));
  s.appendChild(sozdat('p', 'primer', ins.primer));
  s.appendChild(sozdat('h3', '', 'Как расшифровать')); s.appendChild(sozdat('p', '', T.rasshifrovka[id]));
  s.appendChild(sozdat('h3', '', 'Слабое место')); s.appendChild(sozdat('p', '', ins.kakVskryt));
  s.appendChild(osoboe(id));
  s.appendChild(blokDz(najtiDz(DZ_DLYA[id] || id)));
  return s;
}

// variant: вариант финала — шаги, клетки таблицы, строки ответа
function variant(v) {
  var d = sozdat('div', 'variant'), dve = sozdat('div', 'dve'), pravo = sozdat('div');
  d.appendChild(sozdat('b', '', 'Вариант ' + v.nomer + '. ')); d.appendChild(document.createTextNode(v.shagi));
  dve.appendChild(pustayaSetka(5, 4));
  pravo.appendChild(sozdat('p', '', v.anbur ? 'Шаг 1 (анбуром):' : 'Шаг 1:')); pravo.appendChild(linii(1));
  pravo.appendChild(sozdat('p', '', 'Ответ:')); pravo.appendChild(linii(1));
  dve.appendChild(pravo); d.appendChild(dve);
  return d;
}

// zapolnitNachalo: ключ, алфавит с номерами, доставка ключа
function zapolnitNachalo() {
  var b = Shifry.ABC.split(''), nomera = [];
  b.forEach(function (x, i) { nomera.push(String(i)); });
  el('meta').textContent = T.urok + ' · ' + T.nazvanie + ' · домашнее задание';
  T.uzly[0].klyuch.forEach(function (s) { el('klyuch').appendChild(sozdat('li', '', s)); });
  el('alfavit').appendChild(stroka(b)); el('alfavit').appendChild(stroka(nomera));
  ['В том же пакете — перехватили пакет, перехватили и ключ. Это не защита.',
    'Через другой канал (другой терминал, телефон) — чтобы прочитать, надо перехватить оба пути.',
    'Открытым ключом — адресат выкладывает всем открытый ключ; зашифровать им может каждый, расшифровать — только адресат своим закрытым ключом.'
  ].forEach(function (s) { el('dostavka').appendChild(sozdat('li', '', s)); });
}

// zapustit: собрать справочник
function zapustit() {
  zapolnitNachalo();
  PORYADOK.forEach(function (id, i) { el('instrumenty').appendChild(razdel(id, i + 1)); });
  el('final-soobshchenie').textContent = T.final.soobshchenie;
  T.final.varianty.forEach(function (v) { el('varianty').appendChild(variant(v)); });
  el('pechat').addEventListener('click', function () { window.print(); });
}

zapustit();
