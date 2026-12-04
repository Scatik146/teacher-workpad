/* Урок «Волновой алгоритм», 9 кл. (задание 049, урок 2 из 4 + контрольная).
   Граф, лабиринт, отметки, шаги, тренажёр и калькулятор — общий модуль lib/grafy-seti (GrafySeti).
   Данные и ответы — dannye.js (собран из черновика), тексты — tekst.js. Код — по-фортовски. */
(function () {
'use strict';
var D = window.DANNYE_URKA, T = window.TEKST_URKA, G = window.GrafySeti, K = 'inf11-volnovoj-algoritm';
var EKRANY = [{ id: 'start', nazvanie: 'Заставка' }, { id: 'obyasnenie', nazvanie: 'Объяснение' },
  { id: 'primer', nazvanie: 'Пример по шагам' }, { id: 'drakon', nazvanie: 'ДРАКОН-инструкция' },
  { id: 'z1', nazvanie: 'Задача 1 — тренажёр' }, { id: 'z2', nazvanie: 'Задача 2' },
  { id: 'z3', nazvanie: 'Задача 3' }, { id: 'itog', nazvanie: 'Итог' }];
var LATINICA = { A: 'А', B: 'В', C: 'С', E: 'Е', H: 'Н', K: 'К', M: 'М', O: 'О', P: 'Р', T: 'Т', X: 'Х' };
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
// komnata: ответ ученика «д 6», «D6» → «Д6» (латинские буквы-двойники — в русские)
function komnata(t) {
  return String(t).toUpperCase().replace(/\s/g, '').replace(/[A-Z]/g, b => LATINICA[b] || b);
}
// verno: ответ ученика совпал с ответом json
function verno(z, k, t) {
  return k === 'sunduk' ? komnata(t) === z.sunduk : Number(t) === z.shagov;
}

/* ---------- объяснение и пример ---------- */
// postroitObyasnenie: тексты razbory.md, рисунки графа 4×4 и лабиринта 6×6
function postroitObyasnenie() {
  var t = el('t-obyasnenie'), r = el('r-obyasnenie'), v = sozdat('p');
  T.obyasnenie.forEach(a => abzac(t, a));
  [T.graf, T.labirint, T.shahmaty].forEach(a => abzac(t, a));
  v.appendChild(sozdat('b', '', T.vopros)); t.appendChild(v);
  r.classList.add('ris-dva'); r.innerHTML = G.svgVolny(D.graf4) + G.svgVolny(D.labirint6);
}
// postroitPrimer: граф 4×4 и лабиринт 6×6 с вкладками и шаговиком «Шаг / Назад / Сначала»
function postroitPrimer() {
  var grafy = [D.graf4, D.labirint6];
  G.vkladki(el('v-primer'), T.primer, i => {
    var v = G.pokazat(el('primer-set'), grafy[i], { instrumenty: false });
    el('t-primer').textContent = i ? T.labirint6 + ' ' + T.vopros : T.graf;
    G.shagovik(el('primer-knopki'), el('primer-tekst'), G.shagiVolny(grafy[i]), v).pokazat();
  });
}

/* ---------- задачи ---------- */
// pravayaKolonka: два ответа (верный — из json) и калькулятор на 4 действия — слова модуля
function pravayaKolonka(z, n) {
  return G.kolonkaOtvetov(T.voprosy.map(q => G.strokaOtveta(S, n + '-' + q.k, q.tekst(z), t => verno(z, q.k, t), sohranit, q.k !== 'sunduk')));
}
// shapkaZadachi: заголовок слева; условие и подсказка — в правой колонке, чтобы лабиринт влез по высоте
function shapkaZadachi(lev, prav, n, z) {
  lev.appendChild(sozdat('h2', '', n === 1 ? 'Задача 1 — тренажёр: каждый шаг делаешь сам' : 'Задача ' + n));
  prav.insertBefore(sozdat('p', 'podskazka', n === 1 ? 'Щёлкай по комнатам и вписывай числа — программа проверит каждый шаг. Застрял — «Шаг» сделает его за тебя.'
    : 'Лабиринт — твой лист: выбери инструмент и щёлкай по комнатам (число, кружок, ластик).'), prav.firstChild);
  prav.insertBefore(sozdat('p', 'uslovie', 'Старт ' + z.start + '. ' + T.vopros), prav.firstChild);
}
// postroitZadachu: экран задачи n — лабиринт слева, ответы и калькулятор справа
function postroitZadachu(n) {
  var z = D.zadachi[n - 1], lev = sozdat('div', 'lev'), obertka = sozdat('div', 'zad');
  var tekst = sozdat('div', 'gs-trtekst'), knopki = sozdat('div', 'knopki-shagov'), mesto = sozdat('div');
  var prav = pravayaKolonka(z, n);
  shapkaZadachi(lev, prav, n, z);
  if (n === 1) { lev.appendChild(tekst); lev.appendChild(knopki); }
  lev.appendChild(mesto); obertka.appendChild(lev); obertka.appendChild(prav); el('z' + n).appendChild(obertka);
  if (n === 1) G.trenazherVolny(knopki, tekst, z, G.pokazat(mesto, z, { instrumenty: false }));
  else G.pokazat(mesto, z, { klyuch: 'inf11-z' + n, instrumenty: true });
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
// steretListy: стереть отметки на лабиринтах задач (ключи inf11-z…)
function steretListy() {
  try { Object.keys(localStorage).filter(k => k.indexOf('inf11-z') === 0).forEach(k => localStorage.removeItem(k)); } catch (e) { S = S || null; }
}
// zanovo: новая смена — всё с начала
function zanovo() {
  steretListy(); S = Slova.zanovo(K, novoe); location.reload();
}
// postroitVse: все экраны урока
function postroitVse(s) {
  S = s; el('podzagolovok').textContent = T.podzagolovok;
  postroitObyasnenie(); postroitPrimer(); [1, 2, 3].forEach(postroitZadachu);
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
