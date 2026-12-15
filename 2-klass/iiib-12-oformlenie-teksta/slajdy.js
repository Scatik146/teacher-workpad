/* ===== Слайды на доску — урок «Оформление текста» (2 класс) =====
   Код «по-фортовски». Данные — TEKST.SLAJDY в tekst.js; общие слова — lib/slova/slova.js
   (Slova.el, Slova.sozdat, Slova.napravlenieKlavishi, Slova.spisokSlajdov, Slova.podklyuchitMenu).
   Листать: кнопки ← →, стрелки, пробел, PageUp/PageDown (пульт). Меню — Ctrl+Alt+M.
*/
'use strict';
var nomerSlajda = 0;

/* ---------- нижний слой ---------- */

// sozdat: новый элемент с классом и текстом (слово Slova.sozdat)
function sozdat(teg, klass, tekst) {
  var uzel = Slova.sozdat(teg, klass, tekst);
  return uzel;
}

/* ---------- средний слой: части слайдов своего вида ---------- */

// kartinkaOtkrytki: открытка с пустым окном — флажки, «Праздник!», шарики
function kartinkaOtkrytki() {
  var o = sozdat('div', 'otkrytka-slajd');
  o.append(sozdat('div', 'flazhki'), sozdat('p', 'prazdnik', TEKST.OTKRYTKA.zagolovok), sozdat('div', 'okno', '?'));
  o.append(sozdat('span', 'shar shar1'), sozdat('span', 'shar shar2'));
  return o;
}

// shagi: цепочка шагов со стрелками
function shagi(spisok) {
  var s = sozdat('div', 'shagi');
  spisok.forEach(function (t, i) {
    if (i > 0) { s.append(sozdat('span', 'strelka', '→')); }
    s.append(sozdat('span', 'shag', t));
  });
  return s;
}

// proba: слово «Приглашение» простым шрифтом — как после набора
function proba() {
  var p = sozdat('div', 'list-writer');
  p.append(sozdat('p', 'prosto', TEKST.PRIGLASHENIE[0]));
  return p;
}

// knopkaPaneli: кнопка макета панели с подписью снизу
function knopkaPaneli(k) {
  var b = sozdat('div', 'v-paneli');
  b.append(sozdat('span', 'kn ' + k.klass, k.znak), sozdat('span', 'podpis', k.podpis));
  return b;
}

// panel: макет панели «Форматирование»
function panel() {
  var p = sozdat('div', 'panel-writer');
  TEKST.PANEL.forEach(function (k) { p.append(knopkaPaneli(k)); });
  return p;
}

// obrazec: текст учителя, оформленный — пример для всех
function obrazec() {
  var p = sozdat('div', 'list-writer obrazec');
  TEKST.PRIGLASHENIE.forEach(function (t, i) { p.append(sozdat('p', 'stroka' + (i + 1), t)); });
  p.append(sozdat('p', 'podpis-obrazca', TEKST.PRIGLASHENIE_PODPIS));
  return p;
}

// narisovatShemu: ДРАКОН-схема в рамку, если обёртка загружена; «Конец» — шрифтом начала
function narisovatShemu(r, imya) {
  if (window.DrakonShema) { window.DrakonShema.pokazat(r, TEKST[imya], { konecKakNachalo: true }); }
}

// risunokShemy: рамка ДРАКОН-схемы по имени в TEKST — рисуется, когда слайд уже на странице
function risunokShemy(imya) {
  var r = sozdat('div', 'shema');
  setTimeout(function () { narisovatShemu(r, imya); }, 0);
  return r;
}

// otkrytOtvet: кнопка открывает свой ответ
function otkrytOtvet(knopka, otvet) {
  otvet.hidden = false;
  knopka.classList.add('nazhata');
}

// knopkaVoprosa: кнопка-загадка «что сделает?» и спрятанный ответ
function knopkaVoprosa(k) {
  var b = sozdat('div', 'zagadka');
  var knopka = sozdat('button', 'kn ' + k.klass, k.znak);
  var otvet = sozdat('span', 'otvet', k.otvet);
  knopka.type = 'button';
  otvet.hidden = true;
  knopka.addEventListener('click', function () { otkrytOtvet(knopka, otvet); });
  b.append(knopka, otvet);
  return b;
}

// knopki: ряд кнопок-загадок
function knopki() {
  var r = sozdat('div', 'zagadki');
  TEKST.KNOPKI.forEach(function (k) { r.append(knopkaVoprosa(k)); });
  return r;
}

// osobayaChast: что рисует слайд своего вида
function osobayaChast(sl) {
  var chast = null;
  if (sl.vid === 'otkrytka') { chast = kartinkaOtkrytki(); }
  if (sl.vid === 'shagi') { chast = shagi(sl.shagi); }
  if (sl.vid === 'proba') { chast = proba(); }
  if (sl.vid === 'panel') { chast = panel(); }
  if (sl.vid === 'tekst') { chast = obrazec(); }
  if (sl.vid === 'shema') { chast = risunokShemy(sl.shema); }
  if (sl.vid === 'knopki') { chast = knopki(); }
  return chast;
}

/* ---------- верхний слой ---------- */

// narisovatSlajd: заголовок, особая часть, строки, подсказка учителю, номер
function narisovatSlajd(n) {
  var sl = TEKST.SLAJDY[n];
  var mesto = Slova.el('slajd');
  var chast = osobayaChast(sl);
  mesto.textContent = '';
  mesto.className = 'slajd vid-' + sl.vid;
  mesto.append(sozdat('h1', '', sl.zagolovok));
  if (chast) { mesto.append(chast); }
  sl.stroki.forEach(function (s) { mesto.append(sozdat('p', 'stroka-slajda', s)); });
  mesto.append(sozdat('p', 'uchitelyu', sl.uchitelyu));
  Slova.el('nomer').textContent = (n + 1) + ' / ' + TEKST.SLAJDY.length;
}

// perejti: на слайд n в пределах колоды
function perejti(n) {
  nomerSlajda = Math.max(0, Math.min(TEKST.SLAJDY.length - 1, n));
  narisovatSlajd(nomerSlajda);
}

// klavishi: стрелки, пробел и пульт листают
function klavishi(e) {
  var kuda = Slova.napravlenieKlavishi(e);
  if (kuda !== 0) { perejti(nomerSlajda + kuda); }
}

// zapustit: кнопки, клавиши, меню, первый слайд
function zapustit() {
  Slova.el('k-nazad').addEventListener('click', function () { perejti(nomerSlajda - 1); });
  Slova.el('k-vpered').addEventListener('click', function () { perejti(nomerSlajda + 1); });
  document.addEventListener('keydown', klavishi);
  Slova.podklyuchitMenu({ ekrany: Slova.spisokSlajdov(TEKST.SLAJDY), perejti: function (id) { perejti(Number(id)); } });
  perejti(0);
}

zapustit();
