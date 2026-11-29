/* ===== Экран 3 «Бот, который учится»: сбор → разметка → обучение → проверка, этапы ML по порядку =====
   Код по-фортовски. Часть состояния — S.uch (EkranUchenie.novoe()). */
(function (global) {
'use strict';
var T = global.TEKST, U = T.uchenie, el = global.Slova.el, sozdat = global.Slova.sozdat, knopka = global.Slova.knopka;
var S = null, sohranit = function () {}, kKoncovke = function () {};

// nabor: фразы дата-сета (5, со ★ — 10)
function nabor() {
  return S.uch.zvezda ? T.nabor.concat(T.naborZvezda) : T.nabor;
}

// razmechennyj: дата-сет с метками группы
function razmechennyj() {
  return nabor().map((f, i) => ({ tekst: f.tekst, metka: S.uch.metki[i] }));
}

// soobshchit: строка под экраном
function soobshchit(tekst, kak) {
  var u = el('soobshchenie-uchenie');
  u.textContent = tekst;
  u.className = 'soobshchenie' + (kak ? ' ' + kak : '');
  return u;
}

// tablica: таблица из заголовков и строк ячеек [{t, k}]
function tablica(zagolovki, stroki) {
  var t = sozdat('table', '');
  t.appendChild(stroka(zagolovki.map((z) => ({ t: z, teg: 'th' }))));
  stroki.forEach(function (s) { t.appendChild(stroka(s)); });
  return t;
}

// stroka: строка таблицы; ячейка — текст или узел
function stroka(yachejki) {
  var tr = sozdat('tr', '');
  yachejki.forEach(function (y) {
    var td = sozdat(y.teg || 'td', y.k || '');
    if (y.uzel) { td.appendChild(y.uzel); } else { td.textContent = y.t; }
    tr.appendChild(td);
  });
  return tr;
}

// knopkiMetok: выбор ярлыка для фразы i (порядок перемешан один раз)
function knopkiMetok(i) {
  var d = sozdat('div', 'metki-knopki');
  if (!S.uch.poryadok[i]) { S.uch.poryadok[i] = global.Remont.peremeshat(T.metki); }
  S.uch.poryadok[i].forEach(function (m) {
    var b = knopka(m, function () { S.uch.metki[i] = m; pokazat(); }, 'knopka' + (S.uch.metki[i] === m ? ' vybrana' : ''));
    d.appendChild(b);
  });
  return d;
}

// shagSbor: этап 1 — фразы клиентов
function shagSbor(mesto) {
  mesto.appendChild(tablica(['№', 'Фраза клиента'], nabor().map((f, i) => [{ t: i + 1 }, { t: f.tekst }])));
  return [knopka(U.etapy[1] + ' →', function () { S.uch.etap = 1; pokazat(); }, 'knopka knopka--glav')];
}

// shagRazmetka: этап 2 — ярлык на каждую фразу
function shagRazmetka(mesto) {
  var vse = nabor().every((f, i) => !!S.uch.metki[i]);
  mesto.appendChild(tablica(['Фраза клиента', 'Чего хочет клиент?'], nabor().map((f, i) => [{ t: f.tekst }, { uzel: knopkiMetok(i) }])));
  var b = knopka(U.knopkaObuchit, function () { S.uch.model = global.Uchenie.obuchit(razmechennyj()); S.uch.etap = 2; pokazat(); }, 'knopka knopka--glav');
  b.disabled = !vse;
  return [b];
}

// shagObuchenie: этап 3 — что бот запомнил (основы слов по ярлыкам)
function shagObuchenie(mesto) {
  mesto.appendChild(tablica(['Ярлык', 'Слова (основы), которые бот запомнил'], T.metki.map((m) => [{ t: m }, { t: S.uch.model[m].join(', ') || '—' }])));
  return [knopka(U.etapy[3] + ' →', function () { S.uch.itog = global.Uchenie.proverit(S.uch.model); S.uch.etap = 3; pokazat(); }, 'knopka knopka--glav')];
}

// strokaItoga: ячейки строки проверки — фраза, счёт, решение бота, верно ли
function strokaItoga(s) {
  var ya = [{ t: s.tekst }, { t: T.metki.map((m) => s.schet[m]).join(' / ') }, { t: s.metka || U.neUveren }, { t: s.verno ? 'да' : 'нет', k: s.verno ? 'da' : 'net' }];
  return ya;
}

// shagProverka: этап 4 — угадывание на новых фразах, итог, ★ и переразметка
function shagProverka(mesto) {
  var I = S.uch.itog, kn = [];
  mesto.appendChild(tablica(['Новая фраза', 'Счёт: ' + T.metki.join(' / '), 'Бот решил', 'Верно?'], I.stroki.map(strokaItoga)));
  soobshchit(U.itog.replace('{n}', I.popadanij).replace('{vsego}', I.vsego), I.popadanij >= T.porogi.bezuprechno ? 'horosho' : '');
  if (!S.uch.zvezda) { kn.push(knopka(U.zvezda, function () { S.uch.zvezda = true; S.uch.etap = 0; pokazat(); }, 'knopka')); }
  kn.push(knopka(U.pereraztmetit, function () { S.uch.etap = 1; pokazat(); }, 'knopka knopka--tihaya'));
  kn.push(knopka('Дальше: этапы обучения →', function () { S.uch.etap = 4; pokazat(); }, 'knopka knopka--glav'));
  return kn;
}

// nazhatEtap: карточка этапа — верная следующая встаёт в ряд
function nazhatEtap(nazvanie) {
  var nado = U.etapy[S.uch.etapyKlik.length];
  if (nazvanie === nado) { S.uch.etapyKlik.push(nazvanie); soobshchit(S.uch.etapyKlik.join(' → '), 'horosho'); }
  else { soobshchit(U.etapyNeTo, 'plokho'); }
  pokazat();
  return nazvanie === nado;
}

// shagEtapy: этап 8 урока — назвать 4 этапа машинного обучения по порядку
function shagEtapy(mesto) {
  var gotovo = S.uch.etapyKlik.length === U.etapy.length, d = sozdat('div', 'kartochki-etapov');
  if (!S.uch.poryadokEtapov) { S.uch.poryadokEtapov = global.Remont.peremeshat(U.etapy); }
  S.uch.poryadokEtapov.forEach(function (e) {
    var b = knopka(e, function () { nazhatEtap(e); }, 'knopka');
    b.disabled = S.uch.etapyKlik.indexOf(e) >= 0;
    d.appendChild(b);
  });
  mesto.appendChild(d);
  var dalshe = knopka(U.kKoncovke, kKoncovke, 'knopka knopka--glav');
  dalshe.disabled = !gotovo;
  return [dalshe];
}

// poyasnenie: текст над этапом
function poyasnenie(etap) {
  var teksty = [U.sbor, U.razmetka, U.obuchenie, U.proverkaTekst, U.etapyVopros];
  return teksty[etap];
}

// shkalaEtapov: полоска из 4 этапов
function shkalaEtapov(etap) {
  var d = el('etapy');
  d.innerHTML = '';
  U.etapy.forEach(function (e, i) { d.appendChild(sozdat('span', i < etap ? 'proshel' : (i === etap ? 'tek' : ''), (i + 1) + '. ' + e)); });
  return d;
}

// pokazat: нарисовать текущий этап экрана
function pokazat() {
  var etap = S.uch.etap, mesto = el('uchenie-mesto'), knopki = el('uchenie-knopki');
  var shagi = [shagSbor, shagRazmetka, shagObuchenie, shagProverka, shagEtapy];
  mesto.innerHTML = ''; knopki.innerHTML = '';
  if (etap !== 3 && etap !== 4) { soobshchit(''); }
  shkalaEtapov(etap);
  el('uchenie-poyasnenie').textContent = poyasnenie(etap);
  shagi[etap](mesto).forEach(function (b) { knopki.appendChild(b); });
  sohranit();
  return etap;
}

// podklyuchit: связать экран с состоянием урока
function podklyuchit(sostoyanie, sohr, kKon) {
  S = sostoyanie; sohranit = sohr; kKoncovke = kKon;
  return S;
}

// novoe: часть состояния для экрана обучения
function novoe() {
  return { etap: 0, zvezda: false, metki: {}, poryadok: {}, model: null, itog: null, etapyKlik: [], poryadokEtapov: null };
}

// zapolnitVerno: для меню учителя — 5 фраз размечены верно, обучено, проверено, этапы названы
function zapolnitVerno(s) {
  T.nabor.forEach(function (f, i) { s.uch.metki[i] = f.metka; });
  s.uch.model = global.Uchenie.obuchit(T.nabor);
  s.uch.itog = global.Uchenie.proverit(s.uch.model);
  s.uch.etapyKlik = U.etapy.slice(); s.uch.etap = 4;
  return s;
}

global.EkranUchenie = { podklyuchit: podklyuchit, pokazat: pokazat, novoe: novoe, zapolnitVerno: zapolnitVerno };
})(window);
