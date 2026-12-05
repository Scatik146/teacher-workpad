/* Урок «Алгоритм Дейкстры», 9 кл. (задание 049, урок 3 из 4 + контрольная).
   Граф с ценами, таблица учителя с обводкой вершины в шапке, шаги, тренажёр, отметки и калькулятор — общий модуль lib/grafy-seti (GrafySeti).
   Данные и ответы — dannye.js (собран из черновика), тексты — tekst.js. Код — по-фортовски. */
(function () {
'use strict';
var D = window.DANNYE_URKA, T = window.TEKST_URKA, G = window.GrafySeti, K = 'inf12-dejkstra';
var EKRANY = [{ id: 'start', nazvanie: 'Заставка' }, { id: 'obyasnenie', nazvanie: 'Объяснение' },
  { id: 'primer', nazvanie: 'Пример по шагам' }, { id: 'drakon', nazvanie: 'ДРАКОН-инструкция' },
  { id: 'z1', nazvanie: 'Задача 1 — тренажёр' }, { id: 'z2', nazvanie: 'Задача 2' },
  { id: 'z3', nazvanie: 'Задача 3' }, { id: 'z4', nazvanie: 'Задача 4' }, { id: 'itog', nazvanie: 'Итог' }];
var S;

/* ---------- маленькие слова ---------- */
// el: элемент страницы по id
function el(id) {
  return document.getElementById(id);
}
// sozdat: новый элемент с классом и текстом
function sozdat(teg, klass, tekst) {
  return Slova.sozdat(teg, klass, tekst);
}
// sohranit: состояние урока — в память браузера
function sohranit() {
  Slova.sohranit(K, S);
}
// abzac: абзац текста в элемент
function abzac(roditel, tekst, klass) {
  roditel.appendChild(sozdat('p', klass, tekst));
}
// vopros: вопрос задачи для модуля: {vid, x}
function vopros(z, k) {
  return k === 'vse' ? { vid: 'vse' } : { vid: k, x: z.otvety[k][0] };
}
// nuzhnyj: верный ответ из dannye.js (из json черновика)
function nuzhnyj(z, k) {
  return k === 'vse' ? z.otvety.vse : z.otvety[k][1];
}
// imyaVoprosa: надпись вкладки — «Кратчайший», «Без Г», «Через Ж»
function imyaVoprosa(z, q) {
  return q.k === 'vse' ? q.imya : q.k === 'bez' ? 'Без ' + z.otvety.bez[0] : 'Через ' + z.otvety.cherez[0];
}
// zhirnoIText: абзац «жирное начало + текст»
function zhirnoIText(roditel, p) {
  var a = sozdat('p');
  a.appendChild(sozdat('b', '', p[0] + ' ')); a.appendChild(document.createTextNode(p[1])); roditel.appendChild(a);
}

/* ---------- объяснение и пример ---------- */
// postroitObyasnenie: способ учителя (razbory.md), схема и таблица цен примера
function postroitObyasnenie() {
  var t = el('t-obyasnenie'), ol = sozdat('ol'), r = el('r-obyasnenie');
  T.obyasnenie.forEach(a => abzac(t, a));
  T.sposob.forEach(a => ol.appendChild(sozdat('li', '', a))); t.appendChild(ol);
  [T.bez, T.cherez].forEach(p => zhirnoIText(t, p));
  r.innerHTML = G.svgDejkstry(D.primer); abzac(r, T.matrica, 'podskazka'); r.insertAdjacentHTML('beforeend', G.matricaVesov(D.primer));
}
// postroitPrimer: пример — схема и таблица Дейкстры, вкладки вопросов и шаговик «Шаг / Назад / Сначала»
function postroitPrimer() {
  var v = G.pokazatDejkstru(el('primer-set'), D.primer, { ris: 'shema' });
  el('t-primer').textContent = T.primer;
  G.vkladki(el('v-primer'), T.voprosy.map(q => imyaVoprosa(D.primer, q)), i =>
    G.shagovik(el('primer-knopki'), el('primer-tekst'), G.shagiDejkstry(D.primer, vopros(D.primer, T.voprosy[i].k)), v).pokazat());
}

/* ---------- задачи ---------- */
// pravayaKolonka: три ответа (верный — из json) и калькулятор на 4 действия — слова модуля
function pravayaKolonka(z, n) {
  return G.kolonkaOtvetov(T.voprosy.map(q => G.strokaOtveta(S, n + '-' + q.k, q.tekst(z), t => Number(t) === nuzhnyj(z, q.k), sohranit, true)));
}
// trenazher: задача 1 — тренажёр таблицы по выбранному вопросу
function trenazher(z, mesto, tekst, knopki) {
  var v = G.pokazatDejkstru(mesto, z, {});
  return i => G.trenazherDejkstry(knopki, tekst, z, vopros(z, T.voprosy[i].k), v);
}
// instrument: задачи 2–4 — только инструменты, у каждого вопроса своя таблица
function instrument(z, n, mesto) {
  return i => G.pokazatDejkstru(mesto, z, { klyuch: 'inf12-z' + n + '-' + T.voprosy[i].k, instrumenty: true, strok: G.STROK_LISTA });
}
// shapkaZadachi: заголовок, условие и подсказка задачи
function shapkaZadachi(lev, n, z) {
  lev.appendChild(sozdat('h2', '', (n === 1 ? 'Задача 1 — тренажёр: каждый шаг делаешь сам. ' : 'Задача ' + n + '. ') + T.vid[z.vid]));
  abzac(lev, n === 1 ? 'Выбери вопрос. Щёлкай по клеткам таблицы и вписывай числа, потом обведи минимум — программа проверит каждый шаг. Застрял — «Шаг» сделает его за тебя.'
    : 'Таблица — твой лист: выбери инструмент и щёлкай по клеткам и буквам шапки (число, кружок, зачеркнуть столбец, ластик). Для каждого вопроса — своя таблица.', 'podskazka');
}
// postroitZadachu: экран задачи n — граф и таблица слева, ответы и калькулятор справа
function postroitZadachu(n) {
  var z = D.zadachi[n - 1], lev = sozdat('div', 'lev'), obertka = sozdat('div', 'zad'), vk = sozdat('div', 'vkladki');
  var tekst = sozdat('div', 'gs-trtekst'), knopki = sozdat('div', 'knopki-shagov'), mesto = sozdat('div');
  shapkaZadachi(lev, n, z); lev.appendChild(vk);
  if (n === 1) { lev.appendChild(tekst); lev.appendChild(knopki); }
  lev.appendChild(mesto); obertka.appendChild(lev); obertka.appendChild(pravayaKolonka(z, n)); el('z' + n).appendChild(obertka);
  G.vkladki(vk, T.voprosy.map(q => imyaVoprosa(z, q)), n === 1 ? trenazher(z, mesto, tekst, knopki) : instrument(z, n, mesto));
}

/* ---------- итог ---------- */
// postroitItog: таблица ответов и число верных — слово модуля
function postroitItog() {
  G.itogUroka(el('itog-tablica'), el('itog-tekst'), S, D.zadachi.length, T.voprosy);
}

/* ---------- экраны ---------- */
// nomer: место экрана в уроке
function nomer(id) {
  return EKRANY.map(e => e.id).indexOf(id);
}
// pokazatEkran: открыть экран; ДРАКОН-схема рисуется при первом показе
function pokazatEkran(id) {
  var i = nomer(id);
  S.ekran = id; sohranit(); Slova.pokazatOdin(Slova.idEkranov(EKRANY), id);
  if (id === 'itog') postroitItog();
  if (id === 'drakon' && !el('drakon-shema').firstChild) DrakonShema.pokazat(el('drakon-shema'), T.shema);
  el('nomer').textContent = i ? EKRANY[i].nazvanie : '';
  el('k-nazad').hidden = i <= 0; el('k-dalshe').hidden = i <= 0 || i >= EKRANY.length - 1;
  window.scrollTo(0, 0);
}
// listat: на экран вперёд (1) или назад (−1)
function listat(shag) {
  var i = nomer(S.ekran) + shag;
  if (i >= 0 && i < EKRANY.length) pokazatEkran(EKRANY[i].id);
}
// novoe: начальное состояние урока
function novoe() {
  return { ekran: 'start', otvety: {}, verno: {} };
}
// steretListy: стереть отметки в таблицах задач (ключи inf12-z…)
function steretListy() {
  try { Object.keys(localStorage).filter(k => k.indexOf('inf12-z') === 0).forEach(k => localStorage.removeItem(k)); } catch (e) { S = S || null; }
}
// zanovo: новая смена — всё с начала
function zanovo() {
  steretListy(); S = Slova.zanovo(K, novoe); location.reload();
}
// postroitVse: все экраны урока
function postroitVse(s) {
  S = s; el('podzagolovok').textContent = T.podzagolovok;
  postroitObyasnenie(); postroitPrimer(); [1, 2, 3, 4].forEach(postroitZadachu);
}
// knopki: кнопки заставки и листания
function knopki() {
  el('k-nachat').onclick = () => pokazatEkran('obyasnenie');
  el('k-zanovo').onclick = zanovo;
  el('k-nazad').onclick = () => listat(-1);
  el('k-dalshe').onclick = () => listat(1);
}
S = Slova.zapustitPrilozhenie({
  klyuch: K, nachalnoe: novoe, goditsya: s => !!s.ekran && !!s.otvety,
  postroit: postroitVse, knopki: knopki,
  menu: () => ({ ekrany: EKRANY, perejti: pokazatEkran, tekushchij: () => S.ekran }),
  pokazat: s => { S = s; pokazatEkran(s.ekran); }
});
})();
