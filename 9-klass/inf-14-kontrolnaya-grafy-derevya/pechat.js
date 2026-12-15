/* Контрольная «Графы и деревья»: страницы печати (razdatka.html — варианты для учеников, A4 книжная)
   и ключа (uchitel.html — ответы и готовые решения). Обе открываются по кодовому слову (решение учителя 07.12).
   Рисунки — слова lib/grafy-seti; данные — dannye.js; условия — tekst.js; готовые решения — proverka.js. По-фортовски. */
(function (global) {
'use strict';
var D = global.DANNYE_URKA, T = global.TEKST_URKA, G = global.GrafySeti, K = global.Kontrol;

/* ---------- нижний слой ---------- */
// el: элемент страницы по id
function el(id) {
  return document.getElementById(id);
}
// blok: новый элемент с классом и HTML внутри
function blok(teg, klass, html) {
  var e = document.createElement(teg);
  e.className = klass; e.innerHTML = html || '';
  return e;
}
// zadacha: данные задачи n варианта v
function zadacha(v, n) {
  return K.ZADACHI[n].dannye(v);
}

/* ---------- рисунки: пустые (ученику) и с решением (учителю) ---------- */
// PUSTYE: по номеру задачи — рисунок без отметок
var PUSTYE = {
  1: z => G.svg(z, G.pustoe()),
  2: z => G.svgVolny(z, { chisla: {}, otmecheno: [] }),
  3: z => G.matricaVesov(z) + G.tablicaDejkstry(z, G.pustoeDejkstry(z.strok)),
  4: z => G.svgZapisi(z, G.pustoeDereva())
};
// RESHENIYA: по номеру задачи — рисунок с готовым решением
var RESHENIYA = {
  1: z => G.svg(z, Object.assign(G.pustoe(), { chisla: G.chislaPutej(z, z.vopros), vycherknut: [z.vopros.x] })),
  2: z => G.svgVolny(z, { chisla: z.ch, otmecheno: [z.sunduk] }),
  3: z => G.matricaVesov(z) + G.tablicaDejkstry(z, Object.assign(G.pustoeDejkstry(z.strok), { kl: K.gotovayaTablica(z) })),
  4: z => G.svgZapisi(z, K.gotovyeNomera(z))
};
// OTVETY: по номеру задачи — ответ строкой
var OTVETY = {
  1: z => String(z.otvet),
  2: z => z.shagov + ' (сундук в ' + z.sunduk + ')',
  3: z => String(z.otvet),
  4: z => z.otvet + '; польская: ' + z.polsk
};

/* ---------- раздатка ---------- */
// mestoOtveta: строки для ответа на бумаге
function mestoOtveta(n) {
  return '<p class="otvet">' + (n === 4 ? 'Польская запись: ______________________________________<br>' : '') + 'Ответ: ____________</p>';
}
// zadachaRazdatki: условие, рисунок, место ответа
function zadachaRazdatki(v, n) {
  var z = zadacha(v, n), t = T.zadachi[n], b = blok('section', 'zadacha z' + n);
  b.innerHTML = '<h3>' + t.zagolovok + '</h3><p>' + G.esc(t.uslovie(z)) + '</p>' + (n === 4 ? '<p class="zapis">' + z.zapis + '</p>' : '') +
    '<div class="ris">' + PUSTYE[n](z) + '</div>' + mestoOtveta(n);
  return b;
}
// variantRazdatki: вариант i на своих листах
function variantRazdatki(v, i) {
  var b = blok('article', 'variant', '<h2>Контрольная «Графы и деревья». Вариант ' + (i + 1) + '</h2><p>Фамилия, имя: ______________________ Класс: ____</p>');
  [1, 2, 3, 4].forEach(n => b.appendChild(zadachaRazdatki(v, n)));
  return b;
}
// razdatka: все варианты
function razdatka() {
  D.varianty.forEach((v, i) => el('stranica').appendChild(variantRazdatki(v, i)));
}

/* ---------- ключ учителя ---------- */
// tablicaOtvetov: вариант × задача
function tablicaOtvetov() {
  var t = blok('table', 'otvety', '<tr><th>Вариант</th>' + [1, 2, 3, 4].map(n => '<th>' + T.zadachi[n].zagolovok + '</th>').join('') + '</tr>');
  D.varianty.forEach((v, i) => t.insertAdjacentHTML('beforeend', '<tr><td>' + (i + 1) + '</td>' +
    [1, 2, 3, 4].map(n => '<td>' + G.esc(OTVETY[n](zadacha(v, n))) + '</td>').join('') + '</tr>'));
  return t;
}
// variantKlyucha: вариант i — решения задач
function variantKlyucha(v, i) {
  var b = blok('article', 'variant', '<h2>Вариант ' + (i + 1) + ' — решения</h2>');
  [1, 2, 3, 4].forEach(n => b.appendChild(blok('section', 'zadacha z' + n, '<h3>' + T.zadachi[n].zagolovok + ': ' + G.esc(OTVETY[n](zadacha(v, n))) +
    '</h3><p>' + G.esc(T.zadachi[n].uslovie(zadacha(v, n))) + '</p><div class="ris">' + RESHENIYA[n](zadacha(v, n)) + '</div>')));
  return b;
}
// klyuch: таблица ответов, правила оценки, решения по вариантам
function klyuch() {
  var s = el('stranica');
  s.appendChild(tablicaOtvetov());
  s.appendChild(blok('ul', 'pravila', T.pravila.map(p => '<li>' + p + '</li>').join('') + '<li>Отметка по сумме из 400 %: «5» — от 334, «4» — от 235, «3» — от 136.</li>'));
  D.varianty.forEach((v, i) => s.appendChild(variantKlyucha(v, i)));
}

/* ---------- кодовое слово ---------- */
// otkryt: слово верное — спрятать вход и построить страницу
function otkryt(postroit) {
  var verno = K.normSlovo(el('slovo').value) === K.normSlovo(T.slovo);
  el('slovo-net').textContent = verno ? '' : 'Неверное кодовое слово.';
  if (verno) { el('vhod').hidden = true; el('k-pechat').hidden = false; postroit(); }
}
// zapustit: вход по слову (кнопка и Enter), печать — кнопкой
function zapustit(postroit) {
  el('k-vojti').onclick = () => otkryt(postroit);
  el('slovo').onkeydown = e => { if (e.key === 'Enter') otkryt(postroit); };
  el('k-pechat').onclick = () => window.print();
}

global.Pechat = { razdatka: () => zapustit(razdatka), klyuch: () => zapustit(klyuch) };
})(window);
