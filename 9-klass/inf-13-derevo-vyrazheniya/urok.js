/* Урок «Дерево выражения», 9 кл. (задание 049, урок 4 из 4 + контрольная).
   Запись «как на доске», дерево, шаги, тренажёр, стакан-стек, отметки и калькулятор — общий модуль lib/grafy-seti
   (grafy-seti.js + derevo-vyrazheniya.js, GrafySeti). Данные и ответы — dannye.js (собран из черновика), тексты — tekst.js. Код — по-фортовски. */
(function () {
'use strict';
var D = window.DANNYE_URKA, T = window.TEKST_URKA, G = window.GrafySeti, K = 'inf13-derevo';
var EKRANY = [{ id: 'start', nazvanie: 'Заставка' }, { id: 'obyasnenie', nazvanie: 'Объяснение' },
  { id: 'primer', nazvanie: 'Пример по шагам' }, { id: 'stek', nazvanie: 'Польская запись и стек' },
  { id: 'drakon', nazvanie: 'ДРАКОН-инструкция' }, { id: 'z1', nazvanie: 'Задача 1 — тренажёр' }, { id: 'z2', nazvanie: 'Задача 2' },
  { id: 'z3', nazvanie: 'Задача 3' }, { id: 'z4', nazvanie: 'Задача 4' }, { id: 'tablicy', nazvanie: 'Запись в таблицах' },
  { id: 'esli', nazvanie: 'Пример: ЕСЛИ и СРЗНАЧ' }, { id: 'esli-drakon', nazvanie: 'Формула — ДРАКОН-схемой' }, { id: 'itog', nazvanie: 'Итог' }];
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
// zhirnoIText: абзац (или пункт списка) «жирное начало + текст»
function zhirnoIText(roditel, p, teg) {
  var a = sozdat(teg || 'p');
  if (p[0]) a.appendChild(sozdat('b', '', p[0] + ' '));
  a.appendChild(document.createTextNode(p[1])); roditel.appendChild(a);
}
// nuzhnyj: верный ответ из dannye.js (из генераторов черновика)
function nuzhnyj(z, k) {
  return k === 'znach' ? z.otvet : z[k];
}
// verno: ответ ученика верен — число или запись (пробелы и вид знаков не важны)
function verno(z, k, t) {
  return k === 'znach' ? Number(t.replace(',', '.')) === z.otvet : G.ravnyZapisi(t, nuzhnyj(z, k));
}
// vse: состояние рисунка с полным ответом — номера, кружки, дерево
function vse(z) {
  var s = G.shagiSkobok(z);
  return Object.assign(s[s.length - 1].sost, { karta: G.polnayaKarta(z), svet: [] });
}

/* ---------- объяснение, пример, стек ---------- */
// postroitObyasnenie: правила (razbory.md) и пример — запись с номерами и дерево
function postroitObyasnenie() {
  var t = el('t-obyasnenie'), r = el('r-obyasnenie');
  T.obyasnenie.forEach(p => zhirnoIText(t, p));
  abzac(r, T.primer, 'podskazka');
  r.insertAdjacentHTML('beforeend', G.svgZapisi(D.primer, vse(D.primer)) + G.svgDereva(D.primer, vse(D.primer)));
}
// postroitPrimer: пример — вкладки «Скобки и порядок», «Дерево», «Три записи» и шаговик «Шаг / Назад / Сначала»
function postroitPrimer() {
  var v = G.pokazatDerevo(el('primer-set'), D.primer), shagi = [G.shagiSkobok, G.shagiDereva, G.shagiZapisej];
  G.vkladki(el('v-primer'), T.vkladkiPrimera, i => G.shagovik(el('primer-knopki'), el('primer-tekst'), shagi[i](D.primer), v).pokazat());
}
// postroitStek: рассказ о польской записи и стакан по шагам на примере
function postroitStek() {
  T.stek.forEach(p => zhirnoIText(el('t-stek'), p));
  G.shagovik(el('stek-knopki'), el('stek-tekst'), G.shagiSteka(D.primer), G.pokazatStek(el('stek-ris'), D.primer)).pokazat();
}

/* ---------- задачи ---------- */
// pravayaKolonka: три ответа (верный — из dannye.js) и калькулятор на 4 действия — слова модуля
function pravayaKolonka(z, n) {
  return G.kolonkaOtvetov(T.voprosy.map(q => G.strokaOtveta(S, n + '-' + q.k, q.tekst(z), t => verno(z, q.k, t), sohranit, q.chislo)));
}
// shapkaZadachi: заголовок, выражение и подсказка задачи
function shapkaZadachi(lev, n, z) {
  lev.appendChild(sozdat('h2', '', (n === 1 ? 'Задача 1 — тренажёр: каждый шаг делаешь сам. ' : 'Задача ' + n + '. ') + z.zapis));
  abzac(lev, n === 1 ? 'Пронумеруй скобки, пронумеруй действия, построй дерево, обойди его для польской и функциональной записи — программа проверит каждый шаг. Застрял — «Шаг» сделает его за тебя.'
    : 'Выбери инструмент: «Номер скобки» — щёлкни скобку и впиши номер; «Номер действия» — щёлкай знаки по порядку; «В дерево» — щёлкни число или знак, потом пустой кружок дерева; ластик.', 'podskazka');
}
// postroitZadachu: экран задачи n — запись и дерево слева, ответы и калькулятор справа
function postroitZadachu(n) {
  var z = D.zadachi[n - 1], lev = sozdat('div', 'lev'), obertka = sozdat('div', 'zad');
  var tekst = sozdat('div', 'gs-trtekst'), knopki = sozdat('div', 'knopki-shagov'), mesto = sozdat('div');
  shapkaZadachi(lev, n, z);
  if (n === 1) { lev.appendChild(tekst); lev.appendChild(knopki); }
  lev.appendChild(mesto); obertka.appendChild(lev); obertka.appendChild(pravayaKolonka(z, n)); el('z' + n).appendChild(obertka);
  if (n === 1) G.trenazherDereva(knopki, tekst, z, G.pokazatDerevo(mesto, z));
  else G.pokazatDerevo(mesto, z, { klyuch: 'inf13-z' + n, instrumenty: true });
}

/* ---------- запись в таблицах: рассказ, пример ЕСЛИ, ДРАКОН-схема ---------- */
// postroitTablicy: почему в электронных таблицах — функциональная запись
function postroitTablicy() {
  el('tablicy-zag').textContent = T.tablicy.zagolovok;
  T.tablicy.punkty.forEach(p => zhirnoIText(el('t-tablicy'), p, 'li'));
}
// yachejki: строка оценок примера таблицей
function yachejki(tb) {
  var imena = Object.keys(tb.yachejki);
  return '<table class="gs-yach"><tr><th></th>' + imena.map(k => '<th>' + k[0] + '</th>').join('') + '<th>E</th></tr><tr><th>2</th>' +
    imena.map(k => '<td>' + tb.yachejki[k] + '</td>').join('') + '<td class="gs-yach-otv">' + tb.otvet + '</td></tr></table>';
}
// postroitEsli: ячейки, формула, шаги вычисления (tablica_esli.py) и дерево формулы
function postroitEsli() {
  var t = el('t-esli'), tb = D.tablica, ol = sozdat('ol');
  el('esli-zag').textContent = T.esli.zagolovok;
  t.insertAdjacentHTML('beforeend', yachejki(tb)); abzac(t, 'В E2: ' + tb.formula, 'formula');
  tb.shagi.forEach(s => ol.appendChild(sozdat('li', '', s.replace(/>=/g, '≥')))); t.appendChild(ol);
  abzac(t, 'В ячейке — «' + tb.otvet + '». ' + T.esli.chitat);
  abzac(el('r-esli'), T.esli.derevo, 'podskazka'); el('r-esli').insertAdjacentHTML('beforeend', G.svgFormuly(tb.derevo));
}
// postroitEsliDrakon: решение формулы ДРАКОН-схемой (рисуется при первом показе экрана)
function postroitEsliDrakon() {
  el('esli-drakon-zag').textContent = T.esliDrakon.zagolovok; el('t-esli-drakon').textContent = T.esliDrakon.svyaz;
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
// narisovatDrakon: ДРАКОН-схема в элемент при первом показе
function narisovatDrakon(id, shema) {
  if (!el(id).firstChild) DrakonShema.pokazat(el(id), shema);
}
// pokazatEkran: открыть экран; ДРАКОН-схемы рисуются при первом показе
function pokazatEkran(id) {
  var i = nomer(id);
  S.ekran = id; sohranit(); Slova.pokazatOdin(Slova.idEkranov(EKRANY), id);
  if (id === 'itog') postroitItog();
  if (id === 'drakon') narisovatDrakon('drakon-shema', T.shema);
  if (id === 'esli-drakon') narisovatDrakon('esli-shema', T.esliDrakon.shema);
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
// steretListy: стереть отметки в задачах (ключи inf13-z…)
function steretListy() {
  try { Object.keys(localStorage).filter(k => k.indexOf('inf13-z') === 0).forEach(k => localStorage.removeItem(k)); } catch (e) { S = S || null; }
}
// zanovo: новая смена — всё с начала
function zanovo() {
  steretListy(); S = Slova.zanovo(K, novoe); location.reload();
}
// postroitVse: все экраны урока
function postroitVse(s) {
  S = s; el('podzagolovok').textContent = T.podzagolovok;
  postroitObyasnenie(); postroitPrimer(); postroitStek(); [1, 2, 3, 4].forEach(postroitZadachu);
  postroitTablicy(); postroitEsli(); postroitEsliDrakon();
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
