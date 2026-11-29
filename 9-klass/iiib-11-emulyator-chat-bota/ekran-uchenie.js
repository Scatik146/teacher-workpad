/* ===== Экран 3 «Бот, который учится»: сбор → разметка → обучение → 3 цикла «проверка → доразметка → переобучение»,
   новые ярлыки — новые правила, последняя проверка, этапы ML по порядку =====
   Код по-фортовски. Часть состояния — S.uch (EkranUchenie.novoe()). Фразы: n0…n4 — стартовые, cK-I — цикл K. */
(function (global) {
'use strict';
var T = global.TEKST, U = T.uchenie, el = global.Slova.el, sozdat = global.Slova.sozdat, knopka = global.Slova.knopka;
var S = null, sohranit = function () {}, kKoncovke = function () {};
var NOMER_ETAPA = { sbor: 0, razmetka: 1, dorazmetka: 1, obuchenie: 2, proverka: 3, itog: 4, etapy: 4 };

// frazyCikla: фразы проверки цикла k с id
function frazyCikla(k) {
  return T.cikly[k].frazy.map((f, i) => ({ id: 'c' + k + '-' + i, tekst: f.tekst, metka: f.metka }));
}

// startovye: стартовый набор с id
function startovye() {
  return T.nabor.map((f, i) => ({ id: 'n' + i, tekst: f.tekst, metka: f.metka }));
}

// dataset: все размеченные группой фразы (стартовые и из проверок)
function dataset() {
  var vse = startovye();
  T.cikly.forEach((c, k) => { vse = vse.concat(frazyCikla(k)); });
  return vse.filter((f) => S.uch.metki[f.id]).map((f) => ({ tekst: f.tekst, metka: S.uch.metki[f.id] }));
}

// otkryta: новый ярлык цикла k уже доступен (прошлые циклы или доразметка этого)
function otkryta(k) {
  return k < S.uch.cikl || (k === S.uch.cikl && S.uch.faza === 'dorazmetka');
}

// dostupnyeMetki: ярлыки для разметки — стартовые и открытые новые
function dostupnyeMetki() {
  var novye = T.cikly.filter((c, k) => c.novayaMetka && otkryta(k)).map((c) => c.novayaMetka);
  return T.metki.concat(novye);
}

// soobshchit: строка под экраном
function soobshchit(tekst, kak) {
  var u = el('soobshchenie-uchenie');
  u.textContent = tekst;
  u.className = 'soobshchenie' + (kak ? ' ' + kak : '');
  return u;
}

// yachejka: ячейка таблицы — текст или узел
function yachejka(y) {
  var td = sozdat(y.teg || 'td', y.k || '');
  if (y.uzel) { td.appendChild(y.uzel); } else { td.textContent = y.t; }
  return td;
}

// tablica: таблица из заголовков и строк ячеек [{t, k, uzel}]
function tablica(zagolovki, stroki) {
  var t = sozdat('table', ''), shapka = sozdat('tr', '');
  zagolovki.forEach((z) => shapka.appendChild(yachejka({ t: z, teg: 'th' })));
  t.appendChild(shapka);
  stroki.forEach((s) => { var tr = sozdat('tr', ''); s.forEach((y) => tr.appendChild(yachejka(y))); t.appendChild(tr); });
  return t;
}

// knopkiMetok: выбор ярлыка для фразы id (стартовые перемешаны; новые ярлыки — в конце)
function knopkiMetok(id) {
  var d = sozdat('div', 'metki-knopki'), metki = dostupnyeMetki();
  if (!S.uch.poryadok[id]) { S.uch.poryadok[id] = global.Remont.peremeshat(T.metki); }
  S.uch.poryadok[id].concat(metki.slice(T.metki.length)).forEach((m) => d.appendChild(knopka(m, () => { S.uch.metki[id] = m; pokazat(); }, 'knopka' + (S.uch.metki[id] === m ? ' vybrana' : ''))));
  return d;
}

// knopkaGlav: главная кнопка перехода к фазе (выключена, если нельзя)
function knopkaGlav(tekst, mozhno, dejstvie) {
  var b = knopka(tekst, () => { dejstvie(); pokazat(); }, 'knopka knopka--glav');
  b.disabled = !mozhno;
  return b;
}

// vseRazmecheny: у всех фраз списка есть ярлык
function vseRazmecheny(frazy) {
  return frazy.every((f) => !!S.uch.metki[f.id]);
}

// fazaSbor: стартовые фразы клиентов
function fazaSbor(mesto) {
  mesto.appendChild(tablica(['№', 'Фраза клиента'], startovye().map((f, i) => [{ t: i + 1 }, { t: f.tekst }])));
  return [knopkaGlav(U.etapy[1] + ' →', true, () => { S.uch.faza = 'razmetka'; })];
}

// fazaRazmetka: ярлык на каждую стартовую фразу
function fazaRazmetka(mesto) {
  mesto.appendChild(tablica(['Фраза клиента', 'Чего хочет клиент?'], startovye().map((f) => [{ t: f.tekst }, { uzel: knopkiMetok(f.id) }])));
  return [knopkaGlav(U.knopkaObuchit, vseRazmecheny(startovye()), () => { S.uch.model = global.Uchenie.obuchit(dataset()); S.uch.faza = 'obuchenie'; })];
}

// fazaObuchenie: что бот запомнил (основы слов по ярлыкам)
function fazaObuchenie(mesto) {
  var M = S.uch.model;
  mesto.appendChild(tablica(['Ярлык', 'Слова (основы), которые бот запомнил'], Object.keys(M).map((m) => [{ t: m }, { t: M[m].join(', ') || '—' }])));
  return [knopkaGlav(U.etapy[3] + ' →', true, proveritCikl)];
}

// proveritCikl: бот угадывает фразы проверки текущего цикла
function proveritCikl() {
  S.uch.itogi[S.uch.cikl] = global.Uchenie.proverit(S.uch.model, frazyCikla(S.uch.cikl));
  S.uch.faza = 'proverka';
  return S.uch.itogi[S.uch.cikl];
}

// strokaItoga: ячейки строки проверки — фраза, счёт, решение бота, верно ли
function strokaItoga(s) {
  var schet = Object.keys(s.schet).map((m) => m + ': ' + s.schet[m]).join(', ');
  var ya = [{ t: s.tekst }, { t: schet }, { t: s.metka || U.neUveren }, { t: s.verno ? 'да' : 'нет', k: s.verno ? 'da' : 'net' }];
  return ya;
}

// fazaProverka: угадывание на новых фразах цикла
function fazaProverka(mesto) {
  var I = S.uch.itogi[S.uch.cikl];
  mesto.appendChild(tablica(['Новая фраза', 'Счёт по ярлыкам', 'Бот решил', 'Верно?'], I.stroki.map(strokaItoga)));
  soobshchit(U.itog.replace('{k}', S.uch.cikl + 1).replace('{n}', I.popadanij).replace('{vsego}', I.vsego), I.popadanij >= T.porogi.bezuprechno ? 'horosho' : '');
  return [knopkaGlav(U.etapy[1] + ': фразы проверки →', true, () => { S.uch.faza = 'dorazmetka'; })];
}

// fazaDorazmetka: разметить фразы проверки; новый ярлык цикла — новое правило бота
function fazaDorazmetka(mesto) {
  var c = T.cikly[S.uch.cikl], frazy = frazyCikla(S.uch.cikl), I = S.uch.itogi[S.uch.cikl];
  if (c.novayaMetka) { soobshchit(U.novayaMetka.replace('{m}', c.novayaMetka).replace('{p}', T.novyePravila[c.novayaMetka])); }
  mesto.appendChild(tablica(['Фраза из проверки', 'Бот решил', 'Чего хочет клиент?'], frazy.map((f, i) => [{ t: f.tekst }, { t: I.stroki[i].metka || U.neUveren }, { uzel: knopkiMetok(f.id) }])));
  return [knopkaGlav(U.vDataset, vseRazmecheny(frazy), sledCikl)];
}

// sledCikl: переобучить на всём дата-сете; следующий цикл или итог
function sledCikl() {
  S.uch.model = global.Uchenie.obuchit(dataset());
  if (S.uch.cikl < T.cikly.length - 1) { S.uch.cikl += 1; S.uch.faza = 'obuchenie'; }
  else { S.uch.faza = 'itog'; }
  return S.uch.faza;
}

// fazaItog: попадания по циклам и последняя проверка фразой «позвать человека»
function fazaItog(mesto) {
  var K = T.kontrolnayaFraza, u = global.Uchenie.ugadat(S.uch.model, K.tekst);
  var istoriya = S.uch.itogi.map((I) => I.popadanij + ' из ' + I.vsego).join(' → ');
  mesto.appendChild(sozdat('p', 'poyasnenie', U.istoriya.replace('{s}', istoriya)));
  mesto.appendChild(sozdat('p', u.metka === K.metka ? 'soobshchenie horosho' : 'soobshchenie plokho', U.kontrol.replace('{f}', K.tekst).replace('{m}', u.metka || U.neUveren)));
  return [knopkaGlav('Дальше: этапы обучения →', true, () => { S.uch.faza = 'etapy'; })];
}

// nazhatEtap: карточка этапа — верная следующая встаёт в ряд
function nazhatEtap(nazvanie) {
  var nado = U.etapy[S.uch.etapyKlik.length];
  if (nazvanie === nado) { S.uch.etapyKlik.push(nazvanie); soobshchit(S.uch.etapyKlik.join(' → '), 'horosho'); }
  else { soobshchit(U.etapyNeTo, 'plokho'); }
  pokazat();
  return nazvanie === nado;
}

// fazaEtapy: этап 8 урока — 4 этапа машинного обучения по порядку
function fazaEtapy(mesto) {
  var d = sozdat('div', 'kartochki-etapov');
  if (!S.uch.poryadokEtapov) { S.uch.poryadokEtapov = global.Remont.peremeshat(U.etapy); }
  S.uch.poryadokEtapov.forEach((e) => { var b = knopka(e, () => nazhatEtap(e), 'knopka'); b.disabled = S.uch.etapyKlik.indexOf(e) >= 0; d.appendChild(b); });
  mesto.appendChild(d);
  var dalshe = knopka(U.kKoncovke, kKoncovke, 'knopka knopka--glav');
  dalshe.disabled = S.uch.etapyKlik.length !== U.etapy.length;
  return [dalshe];
}

// poyasnenie: текст над фазой (номер цикла — в проверке и доразметке)
function poyasnenie(faza) {
  var teksty = { sbor: U.sbor, razmetka: U.razmetka, obuchenie: U.obuchenie, proverka: U.proverkaTekst, dorazmetka: U.dorazmetka, itog: '', etapy: U.etapyVopros };
  return teksty[faza].replace('{k}', S.uch.cikl + 1).replace('{n}', T.cikly.length);
}

// shkalaEtapov: полоска из 4 этапов и номер цикла
function shkalaEtapov(faza) {
  var d = el('etapy'), n = NOMER_ETAPA[faza];
  d.innerHTML = '';
  U.etapy.forEach((e, i) => d.appendChild(sozdat('span', i < n ? 'proshel' : (i === n ? 'tek' : ''), (i + 1) + '. ' + e)));
  d.appendChild(sozdat('span', 'cikl', 'цикл ' + (S.uch.cikl + 1) + ' / ' + T.cikly.length));
  return d;
}

// pokazat: нарисовать текущую фазу экрана
function pokazat() {
  var faza = S.uch.faza, mesto = el('uchenie-mesto'), knopki = el('uchenie-knopki');
  var fazy = { sbor: fazaSbor, razmetka: fazaRazmetka, obuchenie: fazaObuchenie, proverka: fazaProverka, dorazmetka: fazaDorazmetka, itog: fazaItog, etapy: fazaEtapy };
  mesto.innerHTML = ''; knopki.innerHTML = '';
  if (faza !== 'proverka' && faza !== 'etapy') { soobshchit(''); }
  shkalaEtapov(faza);
  el('uchenie-poyasnenie').textContent = poyasnenie(faza);
  fazy[faza](mesto).forEach((b) => knopki.appendChild(b));
  sohranit();
  return faza;
}

// podklyuchit: связать экран с состоянием урока
function podklyuchit(sostoyanie, sohr, kKon) {
  S = sostoyanie; sohranit = sohr; kKoncovke = kKon;
  return S;
}

// novoe: часть состояния для экрана обучения
function novoe() {
  return { faza: 'sbor', cikl: 0, metki: {}, poryadok: {}, model: null, itogi: [], etapyKlik: [], poryadokEtapov: null };
}

// zapolnitVerno: для меню учителя — всё размечено верно, 3 цикла пройдены, этапы названы
function zapolnitVerno(s) {
  S = s; S.uch = novoe();
  startovye().forEach((f) => { S.uch.metki[f.id] = f.metka; });
  T.cikly.forEach((c, k) => { S.uch.cikl = k; S.uch.model = global.Uchenie.obuchit(dataset()); proveritCikl(); frazyCikla(k).forEach((f) => { S.uch.metki[f.id] = f.metka; }); });
  S.uch.model = global.Uchenie.obuchit(dataset()); S.uch.etapyKlik = U.etapy.slice(); S.uch.faza = 'etapy';
  return s;
}

global.EkranUchenie = { podklyuchit: podklyuchit, pokazat: pokazat, novoe: novoe, zapolnitVerno: zapolnitVerno };
})(window);
