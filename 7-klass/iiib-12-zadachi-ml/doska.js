/* ===== Доска смены (электронная доска учителя): живая карта, 4 похода от каждого поста, коды =====
   Код по-фортовски. Общие слова — lib/slova/slova.js; модели — model.js; карта — karta.js; тексты — tekst.js.
   Состояние B: {ekran 'start'|'rabota', lampy {пост: {шаг: true}}, provereno {'пост|шаг|id': true}, otkryto [id],
                 kandidaty {пост: id}, post 0|1–4, vybor id|'', kod '', soobshchenie {tekst, ottenok}, zhurnal [строки], itog} */
(function () {
'use strict';
var T = window.TEKST, M = window.Model, K = window.Karta, Slova = window.Slova, el = Slova.el, sozdat = Slova.sozdat;
var ULIKI = M.ulikiNochi(T);
var OTKRYVAT_ZA_RAZ = 3;
var EKRANY = [{ id: 'start', nazvanie: 'Старт' }, { id: 'rabota', nazvanie: 'Рабочая карта' }];
var B = null;

/* ===== Нижний слой: состояние и проверки ===== */

// pustyeLampy: у четырёх постов не горит ни одна лампа
function pustyeLampy() {
  var l = {};
  [1, 2, 3, 4].forEach(function (n) { l[n] = {}; });
  return l;
}

// novoeSostoyanie: чистая доска
function novoeSostoyanie() {
  var b = { ekran: 'start', lampy: pustyeLampy(), provereno: {}, otkryto: [], kandidaty: {}, post: 0, vybor: '', kod: '', soobshchenie: null, zhurnal: [], itog: false };
  return b;
}

// sohranit: состояние доски в память браузера
function sohranit() {
  Slova.sohranit(T.klyuchDoski, B);
  return B;
}

// sleduyushchijShag: какой поход у поста следующий (5 — все сделаны)
function sleduyushchijShag(post) {
  var n = 1;
  while (n <= 4 && B.lampy[post][n]) { n++; }
  return n;
}

// vseTriUliki: отметку указали все три задачи
function vseTriUliki(id) {
  var da = true;
  [1, 2, 3].forEach(function (k) { da = da && ULIKI[k].indexOf(id) >= 0; });
  return da;
}

// verno: отметка подтверждает улику шага (шаг 4 — все три улики)
function verno(shag, id) {
  var da = shag < 4 ? ULIKI[shag].indexOf(id) >= 0 : vseTriUliki(id);
  return da;
}

// klyuchProverki: пост, шаг и отметка — одна попытка
function klyuchProverki(post, shag, id) {
  var k = post + '|' + shag + '|' + id;
  return k;
}

// vremya: часы:минуты сейчас
function vremya() {
  var d = new Date(), s = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  return s;
}

// zapisat: строка в журнал смены
function zapisat(tekst) {
  B.zhurnal.unshift(vremya() + '  ' + tekst);
  return B.zhurnal;
}

// otkrytEshche: раскрыть типы ещё нескольких обычных отметок (подозрительная — до итога)
function otkrytEshche() {
  var ostalos = [];
  T.noch.forEach(function (o) { if (o.id !== T.podozrevaemyj && B.otkryto.indexOf(o.id) < 0) { ostalos.push(o.id); } });
  ostalos.slice(0, OTKRYVAT_ZA_RAZ).forEach(function (id) { B.otkryto.push(id); });
  return B.otkryto;
}

/* ===== Средний слой: карта, посты, шаг ===== */

// otmechenKandidatom: какой-то пост отметил эту отметку кандидатом
function otmechenKandidatom(id) {
  var da = false;
  Object.keys(B.kandidaty).forEach(function (p) { da = da || B.kandidaty[p] === id; });
  return da;
}

// klassOtmetki: цвет отметки на доске
function klassOtmetki(o) {
  var k = [];
  if (B.otkryto.indexOf(o.id) >= 0) { k.push(T.tipy[o.tip].klass); }
  if (B.itog && o.id === T.podozrevaemyj) { k.push('neizv'); }
  if (B.itog && otmechenKandidatom(o.id)) { k.push('kandidat'); }
  if (B.vybor === o.id) { k.push('vybor'); }
  return k.join(' ');
}

// narisovatKartu: живая карта смены
function narisovatKartu() {
  var svg = K.narisovatNebo(el('doska-nebo'), T.noch, { podpisi: true, klass: klassOtmetki, nazhatie: vybratOtmetku });
  var l = Slova.el('doska-legenda');
  l.innerHTML = '';
  [['ne', 'не разобрана'], ['sputnik', 'спутник'], ['musor', 'мусор'], ['meteor', 'метеор']].forEach(function (p) {
    var s = sozdat('span', '', p[1]);
    s.insertBefore(sozdat('i', p[0], ''), s.firstChild);
    l.appendChild(s);
  });
  el('schet').textContent = 'разобрано ' + B.otkryto.length + ' из ' + T.noch.length;
  return svg;
}

// knopkaPosta: пост с четырьмя лампами
function knopkaPosta(n) {
  var d = sozdat('div', '');
  d.appendChild(Slova.knopka('Пост ' + n, function () { B.post = n; B.vybor = ''; B.kod = ''; B.soobshchenie = null; obnovit(); }, 'vtor post' + (B.post === n ? ' vybran' : '')));
  var l = sozdat('div', 'lampy');
  [1, 2, 3, 4].forEach(function (s) { l.appendChild(sozdat('i', B.lampy[n][s] ? 'gorit' : '', '')); });
  d.appendChild(l);
  return d;
}

// narisovatPosty: четыре поста
function narisovatPosty() {
  var d = el('posty');
  d.innerHTML = '';
  [1, 2, 3, 4].forEach(function (n) { d.appendChild(knopkaPosta(n)); });
  return d;
}

// narisovatShag: что докладывает пост, выбранная отметка, кнопка подтверждения, код
function narisovatShag() {
  var d = el('shag');
  d.innerHTML = '';
  if (B.post) { d.appendChild(blokShaga(sleduyushchijShag(B.post))); }
  if (B.soobshchenie) { d.appendChild(sozdat('div', 'soobshchenie ' + B.soobshchenie.ottenok, B.soobshchenie.tekst)); }
  if (B.kod) { d.appendChild(sozdat('div', 'kod-bolshoj', B.kod)); d.appendChild(Slova.knopka('Готово — спрятать код', function () { B.kod = ''; B.post = 0; B.soobshchenie = null; obnovit(); }, 'glav')); }
  return d;
}

// blokShaga: доклад поста по номеру шага
function blokShaga(shag) {
  var b = sozdat('div', '');
  if (shag > 4) { b.appendChild(sozdat('p', '', 'Пост ' + B.post + ': все четыре похода сделаны.')); }
  if (shag <= 4 && !B.kod) {
    var p = T.pohody[shag - 1];
    b.appendChild(sozdat('h3', '', '2. ' + p.ulika));
    b.appendChild(sozdat('p', '', 'Пост ' + B.post + ', ' + p.chto + '.'));
    b.appendChild(sozdat('p', 'mono', B.vybor ? 'Выбрана: ' + B.vybor : 'Отметка не выбрана — нажми её на карте.'));
    var k = Slova.knopka(shag === 4 ? 'ОТМЕТИТЬ КАК КАНДИДАТ' : 'Подтвердить улику', function () { podtverdit(shag); }, 'glav');
    k.disabled = !B.vybor;
    b.appendChild(k);
  }
  return b;
}

// narisovatZhurnal: последние строки журнала
function narisovatZhurnal() {
  var d = el('zhurnal');
  d.innerHTML = '';
  B.zhurnal.slice(0, 8).forEach(function (s) { d.appendChild(sozdat('div', '', s)); });
  return d;
}

// narisovatItog: итог смены — открытый финал
function narisovatItog() {
  var d = el('itog');
  d.innerHTML = '';
  if (B.itog) {
    var b = sozdat('div', 'itog-smeny');
    b.appendChild(sozdat('h2', '', 'Итог смены: ' + T.podozrevaemyj));
    b.appendChild(sozdat('p', '', T.final.status));
    b.appendChild(sozdat('p', '', T.final.otkrytyj));
    b.appendChild(sozdat('p', 'tusk', 'Отметили кандидата: посты ' + (Object.keys(B.kandidaty).join(', ') || '—') + '.'));
    d.appendChild(b);
  }
  return d;
}

/* ===== Верхний слой: действия ===== */

// vybratOtmetku: щелчок по отметке на карте
function vybratOtmetku(o) {
  if (B.post && !B.kod) { B.vybor = o.id; B.soobshchenie = null; obnovit(); }
  return B.vybor;
}

// prinyat: улика подтверждена — лампа, раскрыть карту, код
function prinyat(shag) {
  B.lampy[B.post][shag] = true;
  B.kod = T.kody[shag][B.post - 1];
  B.soobshchenie = { tekst: 'Подтверждено. Код для поста ' + B.post + ':', ottenok: 'ok' };
  if (shag === 4) { B.kandidaty[B.post] = B.vybor; }
  if (shag < 4) { otkrytEshche(); }
  zapisat('пост ' + B.post + ' · ' + T.pohody[shag - 1].ulika + ' · подтверждено');
  if (Object.keys(B.kandidaty).length === 4) { B.itog = true; }
  return B.kod;
}

// podtverdit: проверить выбранную отметку для шага поста
function podtverdit(shag) {
  var k = klyuchProverki(B.post, shag, B.vybor);
  if (B.provereno[k]) { B.soobshchenie = { tekst: 'Эту отметку ваш пост на этом шаге уже проверял. Вернитесь к приложению и перепроверьте расчёт.', ottenok: 'vnimanie' }; }
  if (!B.provereno[k] && verno(shag, B.vybor)) { prinyat(shag); }
  if (!B.provereno[k] && !verno(shag, B.vybor)) { B.soobshchenie = { tekst: 'Не подтверждено: ' + B.vybor + ' эту улику не даёт. Вернитесь и перепроверьте.', ottenok: 'ploho' }; zapisat('пост ' + B.post + ' · шаг ' + shag + ' · не подтверждено'); }
  B.provereno[k] = true;
  B.vybor = '';
  obnovit();
  return shag;
}

// obnovit: перерисовать рабочий экран и сохранить
function obnovit() {
  narisovatKartu();
  narisovatPosty();
  narisovatShag();
  narisovatZhurnal();
  narisovatItog();
  sohranit();
  return B;
}

// pokazatEkran: старт или рабочая карта
function pokazatEkran(id) {
  B.ekran = id;
  el('start').hidden = id !== 'start';
  el('rabota').hidden = id !== 'rabota';
  if (id === 'rabota') { obnovit(); }
  sohranit();
  return id;
}

// postroitVse: название станции и список походов
function postroitVse() {
  el('stanciya').textContent = T.stanciya;
  T.pohody.forEach(function (p) { el('start-pohody').appendChild(sozdat('li', '', p.ulika + ' — идёт ' + p.kto + ': ' + p.chto + '.')); });
  return true;
}

// privyazatKnopki: старт, новая смена, итог
function privyazatKnopki() {
  el('start-nachat').addEventListener('click', function () { pokazatEkran('rabota'); });
  el('start-zanovo').addEventListener('click', function () { B = Slova.zanovo(T.klyuchDoski, novoeSostoyanie); pokazatEkran('start'); });
  el('knopka-itog').addEventListener('click', function () { B.itog = true; obnovit(); });
  return true;
}

B = Slova.zapustitPrilozhenie({
  klyuch: T.klyuchDoski, nachalnoe: novoeSostoyanie, goditsya: function (b) { return !!b.ekran && !!b.lampy; },
  postroit: function (b) { B = b; postroitVse(); }, knopki: privyazatKnopki,
  menu: function () { return { ekrany: EKRANY, perejti: pokazatEkran, tekushchij: function () { return B.ekran; } }; },
  pokazat: function (b) { pokazatEkran(b.ekran); }
});
})();
