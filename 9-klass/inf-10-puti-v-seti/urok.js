/* Урок «Пути в сети», 9 кл. (задание 049, урок 1 из 4 + контрольная).
   Сеть, отметки, шаги, тренажёр и калькулятор — общий модуль lib/grafy-seti (GrafySeti).
   Данные и ответы — dannye.js (собран из черновика), тексты — tekst.js. Код — по-фортовски. */
(function () {
'use strict';
var D = window.DANNYE_URKA, T = window.TEKST_URKA, G = window.GrafySeti, K = 'inf10-puti-v-seti';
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
// vopros: вопрос задачи для модуля: {vid, x}
function vopros(z, k) {
  return k === 'vse' ? { vid: 'vse' } : { vid: k, x: z.otvety[k][0] };
}
// nuzhnyj: верный ответ из dannye.js (из json черновика)
function nuzhnyj(z, k) {
  return k === 'vse' ? z.otvety.vse : z.otvety[k][1];
}
// abzac: абзац текста в элемент
function abzac(roditel, tekst, klass) {
  roditel.appendChild(sozdat('p', klass, tekst));
}
// vydelit: подсветить выбранную вкладку
function vydelit(knopki, i) {
  knopki.forEach((b, j) => b.classList.toggle('vybrana', i === j));
}
// vkladki: кнопки-вкладки; щелчок — vybrat(номер); сразу открыта первая
function vkladki(roditel, imena, vybrat) {
  var knopki = imena.map((imya, i) => Slova.knopka(imya, () => { vydelit(knopki, i); vybrat(i); }, ''));
  roditel.innerHTML = '';
  knopki.forEach(b => roditel.appendChild(b));
  knopki[0].click();
}
// imyaVoprosa: надпись вкладки — «Обычный», «Без Ж», «Через К»
function imyaVoprosa(z, q) {
  return q.k === 'vse' ? 'Обычный' : q.k === 'bez' ? 'Без ' + z.otvety.bez[0] : 'Через ' + z.otvety.cherez[0];
}

/* ---------- объяснение и пример ---------- */
// zhirnoIText: абзац «жирное начало + текст»
function zhirnoIText(roditel, p) {
  var a = sozdat('p');
  a.appendChild(sozdat('b', '', p[0] + ' ')); a.appendChild(document.createTextNode(p[1])); roditel.appendChild(a);
}
// postroitObyasnenie: тексты razbory.md и рисунок примера
function postroitObyasnenie() {
  var t = el('t-obyasnenie'), ul = sozdat('ul');
  T.obyasnenie.forEach(a => abzac(t, a));
  T.pravila.forEach(a => ul.appendChild(sozdat('li', '', a))); t.appendChild(ul);
  [T.bez, T.cherez].forEach(p => zhirnoIText(t, p));
  abzac(t, '★ ' + T.zvezdochka, 'zvezda');
  el('r-obyasnenie').innerHTML = G.svg(D.primer);
}
// postroitPrimer: пример set1 с вкладками и шаговиком «Шаг / Назад / Сначала»
function postroitPrimer() {
  var v = G.pokazat(el('primer-set'), D.primer, { instrumenty: false });
  el('t-primer').textContent = T.primer;
  vkladki(el('v-primer'), T.voprosy.map(q => imyaVoprosa(D.primer, q)), i =>
    G.shagovik(el('primer-knopki'), el('primer-tekst'), G.shagiPutej(D.primer, vopros(D.primer, T.voprosy[i].k)), v).pokazat());
}

/* ---------- задачи ---------- */
// otmetka: «✓ верно», «✗ неверно» или пусто
function otmetka(klyuch) {
  return S.verno[klyuch] === undefined ? '' : S.verno[klyuch] ? '✓ верно' : '✗ неверно';
}
// pokazatOtmetku: надпись и цвет отметки ответа
function pokazatOtmetku(znak, klyuch) {
  znak.textContent = otmetka(klyuch);
  znak.className = 'znak ' + (S.verno[klyuch] === undefined ? '' : S.verno[klyuch] ? 'da' : 'net');
}
// proveritOtvet: ответ ученика против ответа из json; запомнить
function proveritOtvet(z, klyuch, k, inp, znak) {
  S.otvety[klyuch] = inp.value.trim(); S.verno[klyuch] = Number(inp.value.trim()) === nuzhnyj(z, k);
  pokazatOtmetku(znak, klyuch); sohranit();
}
// stroka: вопрос, поле ответа, «Проверить», отметка
function stroka(z, n, q) {
  var klyuch = n + '-' + q.k, li = sozdat('li', 'vopros'), inp = sozdat('input'), znak = sozdat('span', 'znak'), str = sozdat('div', 'vvod');
  var proverit = () => proveritOtvet(z, klyuch, q.k, inp, znak);
  inp.inputMode = 'numeric'; inp.value = S.otvety[klyuch] || ''; inp.setAttribute('aria-label', q.tekst(z));
  inp.onkeydown = e => { if (e.key === 'Enter') proverit(); };
  [inp, Slova.knopka('Проверить', proverit, ''), znak].forEach(e => str.appendChild(e));
  li.appendChild(sozdat('span', 'vtekst', q.tekst(z))); li.appendChild(str); pokazatOtmetku(znak, klyuch);
  return li;
}
// pravayaKolonka: три ответа и калькулятор на 4 действия
function pravayaKolonka(z, n) {
  var p = sozdat('div', 'prav'), ol = sozdat('ol', 'voprosy'), k = sozdat('div');
  p.appendChild(sozdat('h3', '', 'Ответы'));
  T.voprosy.forEach(q => ol.appendChild(stroka(z, n, q)));
  p.appendChild(ol); p.appendChild(sozdat('h3', '', 'Калькулятор')); p.appendChild(k); G.kalkulyator(k);
  return p;
}
// trenazher: задача 1 — тренажёр по выбранному вопросу (учитель 04.12 22:53–22:54)
function trenazher(z, mesto, tekst, knopki) {
  var v = G.pokazat(mesto, z, { instrumenty: false });
  return i => G.trenazherPutej(knopki, tekst, z, vopros(z, T.voprosy[i].k), v);
}
// instrument: задачи 2–4 — только инструменты, у каждого вопроса свой лист
function instrument(z, n, mesto) {
  return i => G.pokazat(mesto, z, { klyuch: 'inf10-z' + n + '-' + T.voprosy[i].k, instrumenty: true });
}
// shapkaZadachi: заголовок и подсказка задачи
function shapkaZadachi(lev, n) {
  lev.appendChild(sozdat('h2', '', n === 1 ? 'Задача 1 — тренажёр: каждый шаг делаешь сам' : 'Задача ' + n));
  abzac(lev, n === 1 ? 'Выбери вопрос. Щёлкай по городам и стрелкам, вписывай числа — программа проверит каждый шаг. Застрял — «Шаг» сделает его за тебя.'
    : 'Сеть — твой лист: выбери инструмент и щёлкай по городам и стрелкам. Для каждого вопроса — свой лист.', 'podskazka');
}
// postroitZadachu: экран задачи n — сеть слева, ответы и калькулятор справа
function postroitZadachu(n) {
  var z = D.zadachi[n - 1], lev = sozdat('div', 'lev'), obertka = sozdat('div', 'zad'), vk = sozdat('div', 'vkladki');
  var tekst = sozdat('div', 'gs-trtekst'), knopki = sozdat('div', 'knopki-shagov'), mesto = sozdat('div');
  shapkaZadachi(lev, n); lev.appendChild(vk);
  if (n === 1) { lev.appendChild(tekst); lev.appendChild(knopki); }
  lev.appendChild(mesto); obertka.appendChild(lev); obertka.appendChild(pravayaKolonka(z, n)); el('z' + n).appendChild(obertka);
  vkladki(vk, T.voprosy.map(q => imyaVoprosa(z, q)), n === 1 ? trenazher(z, mesto, tekst, knopki) : instrument(z, n, mesto));
}

/* ---------- итог ---------- */
// yachejkaItoga: ✓, ✗ или — по ответу ученика
function yachejkaItoga(k) {
  return sozdat('td', S.verno[k] ? 'da' : 'net', S.verno[k] ? '✓' : S.otvety[k] ? '✗' : '—');
}
// postroitItog: таблица ответов и число верных
function postroitItog() {
  var tab = el('itog-tablica'), sh = sozdat('tr'), klyuchi = [];
  tab.innerHTML = '';
  ['Задача'].concat(T.voprosy.map(q => q.imya)).forEach(t => sh.appendChild(sozdat('th', '', t))); tab.appendChild(sh);
  D.zadachi.forEach((z, i) => {
    var tr = sozdat('tr'); tr.appendChild(sozdat('td', '', String(i + 1)));
    T.voprosy.forEach(q => { klyuchi.push((i + 1) + '-' + q.k); tr.appendChild(yachejkaItoga((i + 1) + '-' + q.k)); }); tab.appendChild(tr);
  });
  el('itog-tekst').textContent = 'Верных ответов: ' + klyuchi.filter(k => S.verno[k]).length + ' из ' + klyuchi.length + '.';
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
// steretListy: стереть отметки на сетях задач (ключи inf10-z…)
function steretListy() {
  try { Object.keys(localStorage).filter(k => k.indexOf('inf10-z') === 0).forEach(k => localStorage.removeItem(k)); } catch (e) { S = S || null; }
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
