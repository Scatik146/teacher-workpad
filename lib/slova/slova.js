/* ===== Слова — общий словарь приложений сайта teacher-workpad =====
   Нижний слой: слова, которые раньше каждый урок писал заново (сверка 23.11:
   ii-komanda komanda/chernoviki/teacher-workpad/razbor-23-11/sverka-kopij.md).
   Список и правила — lib/slova/SLOVA.md. Код по-фортовски.

   Подключение (из папки урока), до своих скриптов урока:
     <script src="../../lib/menu-ekranov/menu-ekranov.js"></script>
     <script src="../../lib/slova/slova.js"></script>
   Дальше в уроке: Slova.sozdat('div', 'klass', 'текст'), Slova.zapustitPrilozhenie({…}) и т. д.
*/
window.Slova = (function () {
'use strict';

// el: элемент страницы по id (нет — null)
function el(id) {
  var uzel = document.getElementById(id);
  return uzel;
}

// sozdat: новый элемент с классом и текстом; текст 0 и '' тоже ставится
function sozdat(teg, klass, tekst) {
  var uzel = document.createElement(teg);
  if (klass) { uzel.className = klass; }
  if (tekst !== undefined) { uzel.textContent = tekst; }
  return uzel;
}

// sohranit: записать состояние в память браузера; памяти нет — урок идёт дальше
function sohranit(klyuch, sostoyanie) {
  var udalos = true;
  try { localStorage.setItem(klyuch, JSON.stringify(sostoyanie)); } catch (e) { udalos = false; }
  return udalos;
}

// prochitat: сохранённое состояние или null (нет, испорчено, памяти нет)
function prochitat(klyuch) {
  var s = null;
  try { s = JSON.parse(localStorage.getItem(klyuch)); } catch (e) { s = null; }
  if (typeof s !== 'object') { s = null; }
  return s;
}

// zagruzit: новое состояние, поверх — сохранённое, если оно годится (goditsya необязательна)
function zagruzit(klyuch, nachalnoe, goditsya) {
  var s = nachalnoe();
  var bylo = prochitat(klyuch);
  if (bylo && (!goditsya || goditsya(bylo))) { s = Object.assign(s, bylo); }
  return s;
}

// tekushchijEkran: id открытого экрана из состояния урока
function tekushchijEkran(sostoyanie) {
  var id = sostoyanie.ekran;
  return id;
}

// pokazatOdin: показать экран id, остальные спрятать; klass — показ классом, без него — hidden
function pokazatOdin(idEkranov, id, klass) {
  idEkranov.forEach(function (e) {
    var uzel = el(e);
    if (uzel && klass) { uzel.classList.toggle(klass, e === id); }
    if (uzel && !klass) { uzel.hidden = e !== id; }
  });
  return id;
}

// knopkaPechati: кнопка с данным id печатает страницу; кнопки нет — ничего
function knopkaPechati(id) {
  var knopka = el(id);
  if (knopka) { knopka.addEventListener('click', function () { window.print(); }); }
  return !!knopka;
}

// podklyuchitMenu: скрытое меню Ctrl+Alt+M, если модуль меню загружен
function podklyuchitMenu(nastrojki) {
  var est = !!window.MenuEkranov;
  if (est) { window.MenuEkranov.podklyuchit(nastrojki); }
  return est;
}

// narisovatKonspekt: конспект ДРАКОН-ГРАФ в элемент id, если библиотека конспекта загружена
function narisovatKonspekt(id, tekst, klass, shirina) {
  var blok = el(id);
  var mozhno = !!(blok && window.Konspekt);
  if (mozhno) { window.Konspekt.draw(blok, tekst, { class: klass, width: shirina }); }
  return mozhno;
}

// Поля n: {klyuch, nachalnoe, goditsya?, postroit(S), knopki(S), menu(S) → настройки меню, pokazat(S)}
// zapustitPrilozhenie: шаблон запуска — загрузить → построить → кнопки → меню → показать
function zapustitPrilozhenie(n) {
  var S = zagruzit(n.klyuch, n.nachalnoe, n.goditsya);
  if (n.postroit) { n.postroit(S); }
  if (n.knopki) { n.knopki(S); }
  if (n.menu) { podklyuchitMenu(n.menu(S)); }
  if (n.pokazat) { n.pokazat(S); }
  return S;
}

/* ===== Скелет 29.11: слова, которые уроки 22–29.11 писали заново
   (сверка тел копий — ii-komanda komanda/chernoviki/teacher-workpad/razbor-29-11/sverka-skeleta.md). */

/* Элемент */

// knopka: кнопка с надписью и классом; щелчок — действие
function knopka(tekst, dejstvie, klass) {
  var b = sozdat('button', klass || '', tekst);
  b.addEventListener('click', dejstvie);
  return b;
}

/* Прогресс */

// zanovo: начать с начала — новое состояние записать в память и отдать уроку
function zanovo(klyuch, nachalnoe) {
  var s = nachalnoe();
  sohranit(klyuch, s);
  return s;
}

/* Экраны */

// idEkranov: id экранов из списка экранов урока [{id, nazvanie}]
function idEkranov(ekrany) {
  var ids = [];
  ekrany.forEach(function (e) { ids.push(e.id); });
  return ids;
}

// knopkaDalshe: блок div.dalshe с кнопкой «Дальше»; нельзя — кнопка выключена
function knopkaDalshe(tekst, mozhno, perejti) {
  var d = sozdat('div', 'dalshe');
  var b = knopka(tekst, perejti, 'glav');
  b.disabled = !mozhno;
  d.appendChild(b);
  return d;
}

/* Меню и клавиши */

/* Клавиши листания: вперёд и назад (e.key). */
var VPERED = ['ArrowRight', 'PageDown', ' '];
var NAZAD = ['ArrowLeft', 'PageUp'];

// napravlenieKlavishi: куда листать по нажатой клавише: 1 — вперёд, −1 — назад, 0 — не листать
function napravlenieKlavishi(e) {
  var kuda = 0;
  if (VPERED.indexOf(e.key) >= 0) { kuda = 1; }
  if (NAZAD.indexOf(e.key) >= 0) { kuda = -1; }
  return kuda;
}

// spisokSlajdov: слайды [{zagolovok}] → пункты меню [{id: номер строкой, nazvanie: «N. заголовок»}]
function spisokSlajdov(slajdy) {
  var spisok = [];
  slajdy.forEach(function (sl, i) { spisok.push({ id: String(i), nazvanie: (i + 1) + '. ' + sl.zagolovok }); });
  return spisok;
}

/* Голос */

// napisat: реплика текстом в элемент по id; элемента нет — ничего
function napisat(id, tekst) {
  var uzel = el(id);
  if (uzel) { uzel.textContent = tekst; }
  return !!uzel;
}

return {
  el: el, sozdat: sozdat, sohranit: sohranit, prochitat: prochitat, zagruzit: zagruzit,
  tekushchijEkran: tekushchijEkran, pokazatOdin: pokazatOdin, knopkaPechati: knopkaPechati,
  podklyuchitMenu: podklyuchitMenu, narisovatKonspekt: narisovatKonspekt,
  zapustitPrilozhenie: zapustitPrilozhenie,
  knopka: knopka, zanovo: zanovo, idEkranov: idEkranov, knopkaDalshe: knopkaDalshe,
  napravlenieKlavishi: napravlenieKlavishi, spisokSlajdov: spisokSlajdov, napisat: napisat
};
})();
